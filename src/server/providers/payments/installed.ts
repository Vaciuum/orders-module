import { loadEveryFileIn } from "#lib/loadEveryFileIn/loadEveryFileIn.ts"
import type { PaymentProvider } from "./contract.ts"

/** Every payment provider in ./plugins/, by file name: adding one is dropping in a file. */
export const paymentProviders = await loadEveryFileIn<PaymentProvider>(
	new URL("./plugins/", import.meta.url),
)
