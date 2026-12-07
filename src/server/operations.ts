import type { OrdersApi } from "#shared/api.ts"
import { createOrderInput } from "#shared/schemas/createOrderInput.ts"
import { customerInput } from "#shared/schemas/customerInput.ts"
import { orderInput } from "#shared/schemas/orderInput.ts"
import { payInput } from "#shared/schemas/payInput.ts"
import { quoteInput } from "#shared/schemas/quoteInput.ts"
import { refundInput } from "#shared/schemas/refundInput.ts"
import { db } from "./db/connection.ts"
import { listOrders } from "./operations/listOrders.ts"
import { listProducts } from "./operations/listProducts.ts"
import { operation } from "./operations/operation.ts"
import { viewOrder } from "./orders/viewOrder/viewOrder.ts"
import { orders } from "./orders.ts"
import { payments } from "./payments.ts"

/** THE list clients can call. Reads compose queries; changes go to `orders`. REST and RPC in api/ both read this list. */
export const operations = {
	listProducts: operation("get", "/products", customerInput, listProducts),
	quoteOrder: operation("post", "/quote", quoteInput, orders.quoteOrder),
	createOrder: operation(
		"post",
		"/orders",
		createOrderInput,
		orders.createOrder,
	),
	listOrders: operation("get", "/orders", customerInput, listOrders),
	getOrder: operation("get", "/orders/:orderId", orderInput, ({ orderId }) =>
		viewOrder(db, orderId),
	),
	payOrder: operation(
		"post",
		"/orders/:orderId/payments",
		payInput,
		payments.payOrder,
	),
	refundOrder: operation(
		"post",
		"/orders/:orderId/refund",
		refundInput,
		payments.refundOrder,
	),
	cancelOrder: operation(
		"post",
		"/orders/:orderId/cancel",
		orderInput,
		orders.cancelOrder,
	),
} satisfies { [Name in keyof OrdersApi]: { call: OrdersApi[Name] } }
