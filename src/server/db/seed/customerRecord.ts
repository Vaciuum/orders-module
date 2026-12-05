import { z } from "zod"

/** A customer exactly as the existing customer module shapes it (spec 6.1). */
export const customerRecord = z.object({
	id: z.string(),
	name: z.string(),
	email: z.email(),
	deliveryCountry: z.string(),
	orderCurrency: z.string(),
	completedOrdersCount: z.int().nonnegative(),
	abandonedOrdersCount: z.int().nonnegative(),
	discountCoupons: z.array(
		z.object({
			code: z.string(),
			expired: z.boolean(),
			discountPercentage: z.number().positive(),
			category: z.string().nullable(),
		}),
	),
})
