import type { OrderSummary } from "./OrderSummary.ts"
import type { Quote } from "./Quote.ts"

/** Everything about one order, including what the customer can do next. */
export type OrderView = Quote &
	OrderSummary & {
		expiresAt: string
		actions: string[]
		payments: {
			kind: string
			outcome: string
			provider: string
			providerReference: string | null
			occurredAt: string
		}[]
		history: { fromStatus: string; toStatus: string; occurredAt: string }[]
		notifications: {
			channel: string
			recipient: string
			attempts: number
			sentAt: string | null
			lastError: string | null
			delivery: string | null
		}[]
	}
