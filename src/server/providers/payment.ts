import { loadModules } from "@orders/lib/loadModules.ts"
import type { PaymentProvider } from "./PaymentProvider.ts"

/** Every provider in ./payment/, by file name: adding one is dropping in a file. */
export const paymentProviders = await loadModules<PaymentProvider>(
	new URL("./payment/", import.meta.url),
)
