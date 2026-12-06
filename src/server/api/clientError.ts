import { z } from "zod"
import { Refusal } from "../Refusal.ts"

/** The error as the client may see it. An unexpected one is logged, and the client sees nothing of it. */
export function clientError(error: unknown) {
	if (error instanceof Refusal) return { status: 409, message: error.message }
	if (error instanceof z.ZodError)
		return { status: 400, message: z.prettifyError(error) }
	console.error(error)
	return undefined
}
