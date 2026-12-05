import { randomUUID } from "node:crypto"
import { sql } from "kysely"
import { db } from "../db/connection.ts"
import { insertCustomer } from "../db/seed/insertCustomer.ts"
import { insertProduct } from "../db/seed/insertProduct.ts"
import { orders } from "../orders.ts"

type Customer = Parameters<typeof insertCustomer>[1]
type Product = Parameters<typeof insertProduct>[1]
type OrderRequest = Partial<Parameters<typeof orders.createOrder>[0]>

/** Spec-shaped fixtures, stored through the same code as the seed. */
export const given = {
	async customer(overrides: Partial<Customer> = {}) {
		const customer: Customer = {
			id: "cus_anna",
			name: "Anna",
			email: "anna@example.com",
			deliveryCountry: "GB",
			orderCurrency: "GBP",
			completedOrdersCount: 0,
			abandonedOrdersCount: 0,
			discountCoupons: [],
			...overrides,
		}
		await insertCustomer(db, customer)
		return customer
	},
	async product(overrides: Partial<Product> = {}) {
		const product: Product = {
			id: "prd_chair",
			name: "Chair",
			shortDescription: "A chair",
			inStock: 5,
			allowSellingWhenOutOfStock: false,
			category: "furniture",
			priceList: { gbpMinor: 10_000, eurMinor: 12_000 },
			...overrides,
		}
		await insertProduct(db, product)
		return product
	},
	order(overrides: OrderRequest = {}) {
		const items = [{ productId: "prd_chair", quantity: 1 }]
		const request = {
			email: "anna@example.com",
			items,
			idempotencyKey: randomUUID(),
		}
		return orders.createOrder({ ...request, ...overrides })
	},
	/** Anna's order for two chairs with a 10% coupon, paid. */
	async paidOrder() {
		const ten = {
			code: "TEN",
			expired: false,
			discountPercentage: 10,
			category: null,
		}
		await given.customer({ discountCoupons: [ten] })
		await given.product({ name: "Oak chair" })
		const order = await given.order({
			items: [{ productId: "prd_chair", quantity: 2 }],
			couponCode: "TEN",
		})
		return orders.payOrder({
			orderId: order.id,
			paymentMethod: "4242",
			idempotencyKey: randomUUID(),
		})
	},
	pastDeadline(orderId: string) {
		return sql`UPDATE orders SET expires_at = now() - interval '1 ms' WHERE id = ${orderId}`.execute(
			db,
		)
	},
}
