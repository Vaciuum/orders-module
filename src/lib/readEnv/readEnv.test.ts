import assert from "node:assert/strict"
import { test } from "node:test"
import { readEnv } from "./readEnv.ts"

test("returns a variable that is set", () => {
	process.env.REQUIRED_ENV_PROBE = "set"
	assert.equal(readEnv("REQUIRED_ENV_PROBE"), "set")
})

test("stops when a variable is missing, naming it", () => {
	delete process.env.REQUIRED_ENV_PROBE
	assert.throws(() => readEnv("REQUIRED_ENV_PROBE"), /REQUIRED_ENV_PROBE/)
})
