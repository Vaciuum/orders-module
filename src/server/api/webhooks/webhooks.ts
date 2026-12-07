import express, { type ErrorRequestHandler, type RequestHandler } from "express"
import { notifications } from "../../notifications.ts"
import { payments } from "../../payments.ts"
import { senders } from "../../providers/notifications/installed.ts"
import { paymentProviders } from "../../providers/payments/installed.ts"
import type { Webhook } from "../../providers/Webhook.ts"

type Reader<News> = { parseWebhook(request: Webhook): News | undefined }

/** One handler for every kind of webhook: the named provider reads its own format (unknown provider 404,
 * unreadable body 400), then the news is applied (204, or 404 if it isn't about anything of ours). */
const receive =
	<News>(
		readers: Record<string, Reader<News>>,
		apply: (name: string, news: News) => Promise<boolean>,
	): RequestHandler<{ name: string }> =>
	async (request, response) => {
		const { name } = request.params
		if (!Object.hasOwn(readers, name)) return void response.sendStatus(404)
		const news = readers[name]?.parseWebhook(request)
		if (!news) return void response.sendStatus(400)
		response.sendStatus((await apply(name, news)) ? 204 : 404)
	}

const crashed: ErrorRequestHandler = (error, _request, response, _next) => {
	console.error(error)
	response.sendStatus(500)
}

/** Providers' later news, at /webhooks/payments/<provider> and /webhooks/notifications/<channel>. Its own door:
 * the callers are providers, not our client, so it isn't built from the operations list, nor offered over RPC. */
export const webhooks = express
	.Router()
	.use(express.json())
	.post(
		"/payments/:name",
		receive(paymentProviders, payments.receivePaymentAnswer),
	)
	.post(
		"/notifications/:name",
		receive(senders, notifications.receiveDeliveryReport),
	)
	.use(crashed)
