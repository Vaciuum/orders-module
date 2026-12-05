import type { z } from "zod"

/** One thing a client can call: its REST route, and its input checked before the step runs. */
export const operation = <Schema extends z.ZodType, Output>(
	method: "get" | "post",
	path: string,
	input: Schema,
	step: (input: z.output<Schema>) => Promise<Output>,
) => ({ method, path, call: (raw: unknown) => step(input.parse(raw)) })
