import { sql } from "kysely"
import type { PaymentStatus } from "../schema/database.ts"

/** The status as of the database clock: an unpaid order past its deadline reads as expired. */
export const paymentStatusNow = sql<PaymentStatus>`
	CASE WHEN orders.payment_status = 'unpaid' AND orders.expires_at <= now()
		THEN 'expired'::payment_status
		ELSE orders.payment_status
	END`
