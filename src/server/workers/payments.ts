import { repeatingTimer } from "#lib/repeatingTimer/repeatingTimer.ts"
import { payments } from "../payments.ts"
import { policy } from "../policy.ts"
import { paymentProviders } from "../providers/payments/installed.ts"

console.log(
	`payment retry worker started: ${Object.keys(paymentProviders).join(", ")}`,
)
await repeatingTimer(policy.paymentRetryEveryMs, async () => {
	const retried = await payments.retryPayments()
	if (retried > 0) console.log(`re-sent ${retried} pending payment call(s)`)
})
