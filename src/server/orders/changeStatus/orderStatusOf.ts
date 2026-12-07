import type { PaymentStatus } from "../../db/schema/database.ts"

/** The order status follows from the payment status, so it is never stored twice. */
export const orderStatusOf: Record<PaymentStatus, string> = {
	unpaid: "pending",
	paid: "completed",
	expired: "abandoned",
	refunded: "refunded",
	cancelled: "cancelled",
}
