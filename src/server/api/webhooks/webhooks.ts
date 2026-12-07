import express, {
	type ErrorRequestHandler,
	type Request,
	type RequestHandler,
} from "express"
import { notifications } from "../../notifications.ts"
import { payments } from "../../payments.ts"
import { senders } from "../../providers/notifications/installed.ts"
import { paymentProviders } from "../../providers/payments/installed.ts"
import type { Webhook } from "../../providers/Webhook.ts"

type Reader<News> = { parseWebhook(request: Webhook): News | undefined }
type Readers<News> = Record<string, Reader<News>>
type Answer = NonNullable<
	ReturnType<(typeof paymentProviders)[string]["parseWebhook"]>
>
type Report = NonNullable<ReturnType<(typeof senders)[string]["parseWebhook"]>>

const parsed = (text: string): unknown => {
	try {
		return JSON.parse(text)
	} catch {
		return undefined
	}
}

/** The webhook exactly as sent: providers sign the raw bytes, so those are kept beside the parsed body. */
const asWebhook = (request: Request): Webhook => {
	const rawBody = Buffer.isBuffer(request.body)
		? request.body.toString("utf8")
		: ""
	return { headers: request.headers, rawBody, body: parsed(rawBody) }
}

/** One handler for every kind of webhook: the named provider reads its own format (unknown provider 404,
 * unreadable 400), then the news is applied (204, or 404 if it isn't about anything of ours). */
const receive =
	<News>(
		readers: Readers<News>,
		apply: (name: string, news: News) => Promise<boolean>,
	): RequestHandler<{ name: string }> =>
	async (request, response) => {
		const { name } = request.params
		if (!Object.hasOwn(readers, name)) return void response.sendStatus(404)
		const news = readers[name]?.parseWebhook(asWebhook(request))
		if (!news) return void response.sendStatus(400)
		response.sendStatus((await apply(name, news)) ? 204 : 404)
	}

const crashed: ErrorRequestHandler = (error, _request, response, _next) => {
	console.error(error)
	response.sendStatus(500)
}

/** Providers' later news, at /webhooks/payments/<provider> and /webhooks/notifications/<channel>. Its own door:
 * the callers are providers, not our client, so it isn't built from the operations list, nor offered over RPC. */
export const webhooks = (
	providers: Readers<Answer> = paymentProviders,
	channels: Readers<Report> = senders,
) =>
	express
		.Router()
		.use(express.raw({ type: () => true }))
		.post("/payments/:name", receive(providers, payments.receivePaymentAnswer))
		.post(
			"/notifications/:name",
			receive(channels, notifications.receiveDeliveryReport),
		)
		.use(crashed)
