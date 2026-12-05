import { createOrder } from "./orders/createOrder.ts"
import { expireOrders } from "./orders/expireOrders.ts"
import { payOrder } from "./orders/payOrder.ts"
import { quoteOrder } from "./orders/quoteOrder.ts"
import { refundOrder } from "./orders/refundOrder.ts"
import { sendNotifications } from "./orders/sendNotifications.ts"

/** Every change to orders. Each is a pipeline of named steps in ./orders/<name>/. */
export const orders = {
	quoteOrder,
	createOrder,
	payOrder,
	refundOrder,
	expireOrders,
	sendNotifications,
}
