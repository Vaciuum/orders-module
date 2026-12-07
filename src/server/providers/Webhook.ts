/** A webhook as a provider sent it: the headers carry its signature, `rawBody` the exact bytes it signed, `body` the same parsed. */
export type Webhook = {
	headers: Record<string, unknown>
	rawBody: string
	body: unknown
}
