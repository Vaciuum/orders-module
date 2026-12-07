import { queueNotifications } from "./notifications/queueNotifications/queueNotifications.ts"
import { receiveDeliveryReport } from "./notifications/receiveDeliveryReport/receiveDeliveryReport.ts"
import { sendNotifications } from "./notifications/sendNotifications/sendNotifications.ts"

/** Everything about telling customers: queue a message when an order changes, send it, take the service's later report on it.
 * Each is a pipeline of named steps in ./notifications/<name>/; what each message says lives in ./notifications/messages/, one file per status. */
export const notifications = {
	queueNotifications,
	sendNotifications,
	receiveDeliveryReport,
}
