import { z } from "zod"
import { db } from "./connection.ts"
import { customerRecord } from "./seed/customerRecord.ts"
import customers from "./seed/customers.json" with { type: "json" }
import { insertCustomer } from "./seed/insertCustomer.ts"
import { insertProduct } from "./seed/insertProduct.ts"
import { productRecord } from "./seed/productRecord.ts"
import products from "./seed/products.json" with { type: "json" }

const customerRows = z.array(customerRecord).parse(customers)
const productRows = z.array(productRecord).parse(products)

await db.transaction().execute(async (trx) => {
	for (const customer of customerRows) await insertCustomer(trx, customer)
	for (const product of productRows) await insertProduct(trx, product)
})
console.log(
	`seeded ${customerRows.length} customers, ${productRows.length} products`,
)
await db.destroy()
