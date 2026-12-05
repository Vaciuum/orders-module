import type { OrdersApi } from "@orders/shared/api.ts"
import { createOrderInput } from "@orders/shared/schemas/createOrderInput.ts"
import { customerInput } from "@orders/shared/schemas/customerInput.ts"
import { orderInput } from "@orders/shared/schemas/orderInput.ts"
import { payInput } from "@orders/shared/schemas/payInput.ts"
import { quoteInput } from "@orders/shared/schemas/quoteInput.ts"
import { refundInput } from "@orders/shared/schemas/refundInput.ts"
import { db } from "./db/connection.ts"
import { listOrders } from "./operations/listOrders.ts"
import { listProducts } from "./operations/listProducts.ts"
import { operation } from "./operations/operation.ts"
import { viewOrder } from "./orders/viewOrder.ts"
import { orders } from "./orders.ts"

/** THE list clients can call. Reads compose queries; changes go to `orders`. Both adapters read this list. */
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
		orders.payOrder,
	),
	refundOrder: operation(
		"post",
		"/orders/:orderId/refund",
		refundInput,
		orders.refundOrder,
	),
} satisfies { [Name in keyof OrdersApi]: { call: OrdersApi[Name] } }
