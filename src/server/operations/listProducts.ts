import type { ProductView } from "@orders/shared/views/ProductView.ts"
import { db } from "../db/connection.ts"
import { customerByEmail } from "../db/functions/customerByEmail.ts"
import { productsIn } from "../db/functions/productsIn.ts"
import { vatRateFor } from "../orders/priceOrder/vatRateFor.ts"

/** Find the customer → check we deliver to them → the products priced in their currency. */
export async function listProducts({
	email,
}: {
	email: string
}): Promise<ProductView[]> {
	const customer = await customerByEmail(db, email)
	vatRateFor(customer.deliveryCountry, customer.now)
	return productsIn(db, customer.orderCurrency)
}
