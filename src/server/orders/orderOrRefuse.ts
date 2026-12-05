import { Refusal } from "../Refusal.ts"

/** The order that was found, or a refusal naming the id that wasn't. */
export function orderOrRefuse<Order>(
	order: Order | undefined,
	orderId: string,
): Order {
	if (order === undefined) throw new Refusal(`There is no order ${orderId}`)
	return order
}
