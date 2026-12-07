import type { ApiError } from "#shared/answer/ApiError.ts"

type Code = ApiError["code"]
type ErrorOf<C extends Code> = Extract<ApiError, { code: C }>
type Wording = { [C in Code]: (error: ErrorOf<C>) => string }

const wording: Wording = {
	UNKNOWN_EMAIL: ({ email }) => `We have no customer with the email ${email}`,
	UNKNOWN_ORDER: () => "We couldn't find that order",
	NOT_DELIVERED: ({ country }) => `Sorry, we don't deliver to ${country} yet`,
	UNKNOWN_PRODUCT: () => "One of these products no longer exists",
	NOT_SOLD_IN_CURRENCY: ({ currency }) =>
		`One of these products isn't sold in ${currency}`,
	SOLD_OUT: ({ product }) => `Sorry, ${product} just sold out`,
	COUPON_NOT_YOURS: ({ coupon }) => `Coupon ${coupon} isn't one of yours`,
	COUPON_EXPIRED: ({ coupon }) => `Coupon ${coupon} has expired`,
	COUPON_IN_USE: ({ coupon }) =>
		`Coupon ${coupon} is already used by another order`,
	COUPON_WRONG_CATEGORY: ({ coupon, category }) =>
		`Coupon ${coupon} only applies to ${category}`,
	PAYMENT_IN_PROGRESS: () =>
		"A payment for this order is already being processed",
	KEY_REUSED: () =>
		"That request was already used for something else. Please try again",
	WRONG_STATUS: ({ to, status }) =>
		`This order is ${status}, so it can't be ${to}`,
	INVALID_INPUT: ({ fields }) => `Please check: ${fields.join(", ")}`,
	UNEXPECTED: () => "Something went wrong. Please try again",
}

/** The words a customer sees for an error. Every code has its own sentence; the build fails if one is missing. */
export function errorText<C extends Code>(error: ErrorOf<C>) {
	const word: (error: ErrorOf<C>) => string = wording[error.code]
	return word(error)
}
