import { z } from "zod"

/** A product exactly as the existing product module shapes it (spec 6.2). */
export const productRecord = z.object({
	id: z.string(),
	name: z.string(),
	shortDescription: z.string(),
	inStock: z.int(),
	allowSellingWhenOutOfStock: z.boolean(),
	category: z.string().nullable(),
	/** Keys like `gbpMinor`; a missing key means "not sold in that currency". */
	priceList: z.record(z.string(), z.int().nonnegative()),
})
