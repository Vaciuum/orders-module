import type { Database } from "../../../db/Database.ts"

type Counter = "completedOrdersCount" | "abandonedOrdersCount"

/** An effect that moves one of the order's customer's tallies by `by`. */
export const adjustCounter =
	(counter: Counter, by: number) => (db: Database, orderId: string) =>
		db
			.updateTable("customers")
			.set(counter, (eb) => eb(counter, "+", by))
			.where("id", "=", (eb) =>
				eb.selectFrom("orders").select("customerId").where("id", "=", orderId),
			)
			.execute()
