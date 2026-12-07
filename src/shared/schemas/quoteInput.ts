import { z } from "zod"
import { policy } from "../policy.ts"
import { email } from "./email.ts"

const item = z.object({
	productId: z.string().min(1),
	quantity: z.int().positive().max(policy.maxQuantityPerLine),
})

const eachProductOnce = (items: z.infer<typeof item>[]) =>
	new Set(items.map((line) => line.productId)).size === items.length

export const quoteInput = z.object({
	email,
	items: z.array(item).min(1).refine(eachProductOnce, "List each product once"),
	couponCode: z.string().min(1).optional(),
})
