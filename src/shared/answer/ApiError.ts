/** Every way an operation can fail: a code both sides agree on, and the details a client needs to word it. */
export type ApiError =
	| { code: "UNKNOWN_EMAIL"; email: string }
	| { code: "UNKNOWN_ORDER"; orderId: string }
	| { code: "NOT_DELIVERED"; country: string }
	| { code: "UNKNOWN_PRODUCT"; productId: string }
	| { code: "NOT_SOLD_IN_CURRENCY"; productId: string; currency: string }
	| { code: "SOLD_OUT"; product: string }
	| { code: "COUPON_NOT_YOURS"; coupon: string }
	| { code: "COUPON_EXPIRED"; coupon: string }
	| { code: "COUPON_IN_USE"; coupon: string }
	| { code: "COUPON_WRONG_CATEGORY"; coupon: string; category: string }
	| { code: "PAYMENT_IN_PROGRESS" }
	| { code: "KEY_REUSED" }
	| { code: "WRONG_STATUS"; from: string; to: string; status: string }
	| { code: "INVALID_INPUT"; fields: string[] }
	| { code: "UNEXPECTED" }
