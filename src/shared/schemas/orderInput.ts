import { z } from "zod"

export const orderInput = z.object({ orderId: z.uuid() })
