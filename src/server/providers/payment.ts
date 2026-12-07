import { loadEveryFileIn } from "#lib/loadEveryFileIn/loadEveryFileIn.ts"
import type { PaymentProvider } from "./PaymentProvider.ts"

/** Every provider in ./payment/, by file name: adding one is dropping in a file. */
export const paymentProviders = await loadEveryFileIn<PaymentProvider>(
	new URL("./payment/", import.meta.url),
)
