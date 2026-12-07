import { createOrder } from "./orders/createOrder/createOrder.ts"
import { expireOrders } from "./orders/expireOrders/expireOrders.ts"
import { payOrder } from "./orders/payOrder/payOrder.ts"
import { quoteOrder } from "./orders/quoteOrder/quoteOrder.ts"
import { refundOrder } from "./orders/refundOrder/refundOrder.ts"
import { sendNotifications } from "./orders/sendNotifications/sendNotifications.ts"

/** Every change to orders. Each is a pipeline of named steps in ./orders/<name>/. */
export const orders = {
	quoteOrder,
	createOrder,
	payOrder,
	refundOrder,
	expireOrders,
	sendNotifications,
}
