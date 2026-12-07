import type { ApiError } from "#shared/answer/ApiError.ts"

/** How REST states each error. Only REST has statuses: RPC carries the same code in its answer. */
export const statusOf: Record<ApiError["code"], number> = {
	UNKNOWN_EMAIL: 409,
	UNKNOWN_ORDER: 409,
	NOT_DELIVERED: 409,
	UNKNOWN_PRODUCT: 409,
	NOT_SOLD_IN_CURRENCY: 409,
	SOLD_OUT: 409,
	COUPON_NOT_YOURS: 409,
	COUPON_EXPIRED: 409,
	COUPON_IN_USE: 409,
	COUPON_WRONG_CATEGORY: 409,
	PAYMENT_IN_PROGRESS: 409,
	KEY_REUSED: 422,
	WRONG_STATUS: 409,
	INVALID_INPUT: 400,
	UNEXPECTED: 500,
}
