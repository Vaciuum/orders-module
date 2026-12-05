/** Reads an environment variable, stopping at startup when it is missing. */
export function requiredEnv(name: string) {
	const value = process.env[name]
	if (value === undefined) {
		throw new Error(`Environment variable ${name} is not set`)
	}
	return value
}
