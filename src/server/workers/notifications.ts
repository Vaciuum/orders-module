import { repeatingTimer } from "#lib/repeatingTimer/repeatingTimer.ts"
import { orders } from "../orders.ts"
import { policy } from "../policy.ts"
import { senders } from "../providers/notification.ts"

console.log(`notification worker started: ${Object.keys(senders).join(", ")}`)
await repeatingTimer(policy.notificationPollEveryMs, () =>
	orders.sendNotifications(senders),
)
