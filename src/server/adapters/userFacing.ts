import { z } from "zod"
import { Refusal } from "../Refusal.ts"

/** What a client may see of an error; nothing for an unexpected one, which stays in the logs. */
export function userFacing(error: unknown) {
	if (error instanceof Refusal) return { status: 409, message: error.message }
	if (error instanceof z.ZodError)
		return { status: 400, message: z.prettifyError(error) }
	console.error(error)
	return undefined
}
