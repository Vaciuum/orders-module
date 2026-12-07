import { type RawBuilder, sql } from "kysely"
import { retryDelay } from "#lib/retryDelay/retryDelay.ts"
import { db } from "../connection.ts"
import type { Database } from "../Database.ts"

type Queue = "payments" | "notifications"
type Wait = { firstMs: number; longestMs?: number }

/** Rows are named by `ctid`, Postgres's address for a row, so one lease serves every queue whatever its key
 * (payments have an `id`, notifications an event and a channel). Safe: it is read and used in one transaction, the row locked. */
const nextDue = (trx: Database, queue: Queue, waiting: RawBuilder<unknown>) =>
	sql<{ ctid: string; attempts: number }>`
		SELECT ctid, attempts FROM ${sql.table(queue)}
		WHERE ${waiting} AND next_attempt_at <= now()
		ORDER BY next_attempt_at LIMIT 1
		FOR UPDATE SKIP LOCKED`.execute(trx)

const lease = <Row>(
	trx: Database,
	queue: Queue,
	ctid: string,
	waitMs: number,
) =>
	sql<Row>`
		UPDATE ${sql.table(queue)}
		SET attempts = attempts + 1,
			next_attempt_at = now() + ${waitMs} * interval '1 millisecond'
		WHERE ctid = ${ctid}::tid
		RETURNING *`.execute(trx)

/** Takes the next row of a retry queue that is `waiting` and due, and leases it in one short commit: one more
 * attempt, its next try pushed back by the retry wait. No other worker takes it meanwhile, and the work itself
 * then runs with no lock held. A worker that dies mid-work only delays it until the lease runs out. */
export const leaseDue = <Row>(
	queue: Queue,
	waiting: RawBuilder<unknown>,
	{ firstMs, longestMs }: Wait,
) =>
	db.transaction().execute(async (trx) => {
		const [due] = (await nextDue(trx, queue, waiting)).rows
		if (!due) return undefined
		const waitMs = retryDelay(due.attempts, firstMs, longestMs)
		return (await lease<Row>(trx, queue, due.ctid, waitMs)).rows[0]
	})
