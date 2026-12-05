import { sql } from "kysely"
import { Refusal } from "../../Refusal.ts"
import type { Database } from "../Database.ts"

/** The customer with this email, with the database clock's `now`; `lock` holds the row. */
export async function customerByEmail(
	db: Database,
	email: string,
	{ lock = false } = {},
) {
	const query = db
		.selectFrom("customers")
		.selectAll()
		.select(sql<Date>`now()`.as("now"))
		.where("email", "=", email)
	const customer = await (lock ? query.forUpdate() : query).executeTakeFirst()
	if (!customer)
		throw new Refusal(`There is no customer with the email ${email}`)
	return customer
}
