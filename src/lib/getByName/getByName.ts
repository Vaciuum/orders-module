/** The entry called `name` in a registry, or a stop naming what is missing. */
export function getByName<T>(registry: Record<string, T>, name: string): T {
	const entry = registry[name]
	if (entry === undefined) {
		throw new Error(`Nothing is registered as "${name}"`)
	}
	return entry
}
