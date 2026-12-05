import { z } from "zod"

/** Emails are compared lowercase, the way customers are stored. */
export const email = z.email().transform((value) => value.toLowerCase())
