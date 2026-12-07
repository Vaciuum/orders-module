import { fingerprint } from "#lib/fingerprint/fingerprint.ts"
import { Refusal } from "./Refusal.ts"

/** A key already seen may only repeat the request it was first used for: the same request replays, a different one is refused. */
export function requireSameRequest<Seen extends { requestFingerprint: string }>(
	seen: Seen,
	request: unknown,
) {
	if (seen.requestFingerprint !== fingerprint(request))
		throw new Refusal({ code: "KEY_REUSED" })
	return seen
}
