import type { z } from "zod"
import type { Answer } from "./answer/Answer.ts"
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

/** Every operation a client can call: its name, input, and the answer it gives. */
export type OrdersApi = {
	listProducts(input: In<typeof customerInput>): Promise<Answer<ProductView[]>>
	quoteOrder(input: In<typeof quoteInput>): Promise<Answer<Quote>>
	createOrder(input: In<typeof createOrderInput>): Promise<Answer<OrderView>>
	listOrders(input: In<typeof customerInput>): Promise<Answer<OrderSummary[]>>
	getOrder(input: In<typeof orderInput>): Promise<Answer<OrderView>>
	payOrder(input: In<typeof payInput>): Promise<Answer<OrderView>>
	refundOrder(input: In<typeof refundInput>): Promise<Answer<OrderView>>
	cancelOrder(input: In<typeof orderInput>): Promise<Answer<OrderView>>
}
