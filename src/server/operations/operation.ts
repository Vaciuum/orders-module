import type { z } from "zod"
import { answer } from "./answer.ts"

/** One thing a client can call: its REST route, and its input checked before the step runs. It answers; it never throws. */
export const operation = <Schema extends z.ZodType, Output>(
	method: "get" | "post",
	path: string,
	input: Schema,
	step: (input: z.output<Schema>) => Promise<Output>,
) => ({
	method,
	path,
	call: (raw: unknown) => answer(() => step(input.parse(raw))),
})
