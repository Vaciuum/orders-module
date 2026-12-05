/** A product as one customer sees it: priced in their own currency. */
export type ProductView = {
	id: string
	name: string
	shortDescription: string
	category: string | null
	currency: string
	priceMinor: number
	inStock: number
	allowSellingWhenOutOfStock: boolean
}
