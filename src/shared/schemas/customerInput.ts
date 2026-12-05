import { z } from "zod"
import { email } from "./email.ts"

export const customerInput = z.object({ email })
