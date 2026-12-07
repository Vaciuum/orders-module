import type { Database } from "../../db/Database.ts"
import { requireSameRequest } from "../requireSameRequest.ts"

/** The order this customer already created with this key, if any; the key reused for a different order is refused. */
export async function replayIfSeen(
	db: Database,
	customerId: string,
	request: { idempotencyKey: string },
) {
	const seen = await db
		.selectFrom("orders")
		.select(["id", "requestFingerprint"])
		.where("customerId", "=", customerId)
		.where("idempotencyKey", "=", request.idempotencyKey)
		.executeTakeFirst()
	return seen && requireSameRequest(seen, request).id
}
