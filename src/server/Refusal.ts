/** A request the business says no to; its message is meant for the customer. */
export class Refusal extends Error {
	name = "Refusal"
}
