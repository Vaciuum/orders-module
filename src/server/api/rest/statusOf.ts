import type { ApiError } from "#shared/answer/ApiError.ts"

/** How REST states each error: 404 the thing in the URL doesn't exist, 422 the request asks for something not allowed,
 * 409 the current state blocks it (it could work later). Only REST has statuses: RPC carries the same code in its answer. */
export const statusOf: Record<ApiError["code"], number> = {
	UNKNOWN_ORDER: 404,
	UNKNOWN_EMAIL: 422,
	UNKNOWN_PRODUCT: 422,
	NOT_DELIVERED: 422,
	NOT_SOLD_IN_CURRENCY: 422,
	COUPON_NOT_YOURS: 422,
	COUPON_EXPIRED: 422,
	COUPON_WRONG_CATEGORY: 422,
	KEY_REUSED: 422,
	SOLD_OUT: 409,
	COUPON_IN_USE: 409,
	PAYMENT_IN_PROGRESS: 409,
	WRONG_STATUS: 409,
	INVALID_INPUT: 400,
	UNEXPECTED: 500,
}
