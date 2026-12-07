import { repeatingTimer } from "#lib/repeatingTimer/repeatingTimer.ts"
import { notifications } from "../notifications.ts"
import { policy } from "../policy.ts"
import { senders } from "../providers/notifications/installed.ts"

console.log(
	`order confirmation worker started: ${Object.keys(senders).join(", ")}`,
)
await repeatingTimer(policy.notificationPollEveryMs, () =>
	notifications.sendNotifications(senders),
)
