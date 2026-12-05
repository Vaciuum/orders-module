import type { z } from "zod"
import type { createOrderInput } from "./schemas/createOrderInput.ts"
import type { customerInput } from "./schemas/customerInput.ts"
import type { orderInput } from "./schemas/orderInput.ts"
import type { payInput } from "./schemas/payInput.ts"
import type { quoteInput } from "./schemas/quoteInput.ts"
import type { refundInput } from "./schemas/refundInput.ts"
import type { OrderSummary } from "./views/OrderSummary.ts"
import type { OrderView } from "./views/OrderView.ts"
import type { ProductView } from "./views/ProductView.ts"
import type { Quote } from "./views/Quote.ts"

type In<Schema extends z.ZodType> = z.input<Schema>

/** Every operation a client can call: its name, input and output. */
export type OrdersApi = {
	listProducts(input: In<typeof customerInput>): Promise<ProductView[]>
	quoteOrder(input: In<typeof quoteInput>): Promise<Quote>
	createOrder(input: In<typeof createOrderInput>): Promise<OrderView>
	listOrders(input: In<typeof customerInput>): Promise<OrderSummary[]>
	getOrder(input: In<typeof orderInput>): Promise<OrderView>
	payOrder(input: In<typeof payInput>): Promise<OrderView>
	refundOrder(input: In<typeof refundInput>): Promise<OrderView>
}
