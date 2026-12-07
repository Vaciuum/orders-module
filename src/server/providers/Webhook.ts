/** A webhook as a provider sent it: the headers carry its signature, the body its news. */
export type Webhook = { headers: Record<string, unknown>; body: unknown }
