import { useState } from "react"

/** One idempotency key per intent: a double click repeats it, a new attempt renews it. */
export function useIntentKey() {
	const [key, setKey] = useState(() => crypto.randomUUID())
	return [key, () => setKey(crypto.randomUUID())] as const
}
