import { cancelOrder } from "./orders/cancelOrder/cancelOrder.ts"
import { createOrder } from "./orders/createOrder/createOrder.ts"
import { expireOrders } from "./orders/expireOrders/expireOrders.ts"
import { quoteOrder } from "./orders/quoteOrder/quoteOrder.ts"

/** Every change to an order's contents and life: price it, create it, cancel or expire it while unpaid.
 * Each is a pipeline of named steps in ./orders/<name>/. Paying is in payments.ts. */
export const orders = {
	quoteOrder,
	createOrder,
	cancelOrder,
	expireOrders,
}
