import { z } from "zod"

/** Made by the client once per intent, so a repeated request is recognised. */
export const idempotencyKey = z.uuid()
