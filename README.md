# Orders module

The Orders module for an e-commerce app with existing customers and products: a live quote, orders that hold stock and coupon for 10 minutes, simulated card payments, automatic expiry, confirmation emails with retries, and full refunds.

| Brief                  | Part of the Orders module                                | Code                                              |
| ---------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| 7.1 Order creation     | quote, create                                            | `server/orders/`                                  |
| 7.2 Order payments     | pay, retry, expire after 10 minutes                      | `server/payments/`, `server/orders/expireOrders/` |
| 7.3 Order confirmation | the confirmation email, its retries and delivery reports | `server/notifications/`                           |
| 7.4 Refunds            | full refund                                              | `server/payments/refundOrder/`                    |
| 7.5 Order management   | list, view, available actions                            | `server/operations/`, `client/`                   |

**Stack:** Node.js + TypeScript (run natively, no build step), React + Vite, PostgreSQL, Kysely, zod, Express 5 (REST) and [`@e280/renraku`](https://github.com/e280/renraku) (RPC, a library my team built), Biome, `node:test`.

## Setup

Needs Node.js 26 or newer and Docker.

```sh
npm install
cp .env.example .env
npm run setup     # Postgres in Docker (port 5433), migrations, seed data
npm run dev       # API :3000, web app :5173, expiry job, confirmation worker, payment retry job
```

Open http://localhost:5173.

- **Customers:** `anna@example.ie` (Ireland, EUR, has coupons), `ben@example.co.uk` (UK, GBP, has coupons), `chloe@example.com` (UK, EUR).
- **Cards:** one ending `4242` is approved; one ending `0002` is declined; one ending `3155` waits for the bank. Its payment stays pending until the simulated bank's webhook arrives:
  `curl -X POST localhost:3000/webhooks/payments/simulatedCard -H 'content-type: application/json' -d '{"reference":"sim_charge_<idempotency key>","outcome":"succeeded"}'`
- **Emails** are printed in the `confirmations` process output. About 30% fail on purpose to show retries (`SIMULATED_EMAIL_FAILURE_RATE` in `.env`, `0` to turn off).
  A delivery report from the (simulated) email service, with the key printed beside the email:
  `curl -X POST localhost:3000/webhooks/notifications/email -H 'content-type: application/json' -d '{"dedupeKey":"<key>","status":"delivered"}'`
- **Tests:** `npm test` (uses a separate `orders_test` database). `npm run check` runs lint, types and tests.

## Architecture

```mermaid
flowchart LR
	Web["Browser (React)"] -->|"RPC /rpc"| Doors
	Other["Other clients, curl"] -->|"REST /api"| Doors
	subgraph API["API instances (stateless)"]
		Doors["REST + RPC adapters"] --> Ops["Operations list"] --> Orders["Order pipelines"]
	end
	Orders -->|"one commit per change"| DB[("PostgreSQL")]
	Orders -->|"no lock held"| Pay["PaymentProvider"]
	Pay -.->|"webhooks: late answers"| Doors
	Expiry["Expiry job (scheduled)"] -->|"every minute"| DB
	Mail["Order confirmation worker"] -->|"email queue"| DB
	Mail --> Sender["Sender"]
	Sender -.->|"webhooks: delivered or bounced"| Doors
	Retry["Payment retry job (scheduled)"] -->|"pending calls"| DB
	Retry --> Pay
```

| Component                              | Responsibility                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Adapters                               | Translate HTTP to operations. Both are built from one list, so a new operation needs no route written by hand.  |
| Operations                             | Validate input (zod) and answer `{ ok, value }` or `{ ok: false, error: { code, … } }`.                         |
| Order pipelines                        | Quote, create, pay, refund, expire. Each is one database transaction.                                           |
| PostgreSQL                             | The only source of truth, and the message queue: unsent confirmation emails and pending payment calls are rows. |
| Expiry job (scheduled)                 | Expires unpaid orders past their deadline and releases their stock and coupon.                                  |
| Order confirmation worker (background) | Sends unsent confirmation emails and retries each until it is sent, the wait doubling up to 10 minutes.         |
| Payment retry job (scheduled)          | Re-sends payment calls that got no clear answer, with their original key, until the provider gives one.         |

|                                             | Locally                              | In production                                 |
| ------------------------------------------- | ------------------------------------ | --------------------------------------------- |
| API, workers, database, migrations          | implemented                          | same code, run as separate processes          |
| Payment provider                            | simulated (test cards)               | a real provider behind the same contract      |
| Email                                       | simulated (printed, random failures) | a real email service behind the same contract |
| Load balancer, secrets, monitoring, backups | not present                          | needed (see Production readiness)             |

## Decisions

- **The database decides.** The client sends only intent (products, quantities, coupon); prices, VAT, totals, stock and every time check come from the server and the database clock.
- **One commit per change.** Stock is taken with a conditional update (`in_stock >= qty`), so two buyers of the last item get one order and one "sold out". The customer row is always locked before any product row, products in id order, and the coupon last, so concurrent jobs never deadlock.
- **Holds, not cart reservations.** Creating an order holds stock and coupon until `expires_at`, fixed at creation. A price preview (`quoteOrder`) uses the same pricing without holding anything.
- **Every status change goes through one function** (`changeStatus`), driven by a table: unpaid → paid, unpaid → expired, paid → refunded. It updates counters, releases stock and coupon, records history and queues emails in the same commit.
- **A payment is written down before the provider is called.** Commit 1 records the attempt as pending; the provider is called with no lock held; commit 2 applies its answer. A timeout isn't a decline: the attempt stays pending, and the retry worker re-sends it with the same key, which is definitive even if the provider never saw the first call. Late answers can also arrive by webhook, through the same apply step. Only one charge per order can be in flight, and money that lands after the order expired is given back automatically.
- **Emails are written in the payment's commit and sent later.** A crash never loses one; a failed send never affects the payment. Two workers never send the same email (`SKIP LOCKED`). Sent means the email service accepted it; its later report (delivered or bounced) arrives by webhook and is kept on the email. A delivery also marks it sent, so it isn't sent twice.
- **Idempotency keys** on create, pay and refund: a double click does the work once and returns the same result.
- **Money in integer minor units.** VAT is charged on the discounted amount and rounded half up, per HMRC VAT Notice 700 §7.3.2 and §17.6. VAT rates per country (GB 20%, IE 23%) live in `server/policy.ts` with their start dates.
- **Errors are shared codes** (`shared/answer/ApiError.ts`). The server never words them; the client turns each code into a sentence, and the build fails if one is missing.
- **A real provider needs only its own API code and a translation layer.** Each provider is one plugin file (`providers/payments/plugins/`, `providers/notifications/plugins/`) that translates between that provider's API and our contract: `charge`, `refund` and `parseWebhook` for payments; `recipientFor`, `send` and `parseWebhook` for messages. The core, the queues, retries and webhooks stay unchanged; its API key and webhook secret go in the environment. Webhooks reach the plugin with the raw body, so it can verify the provider's signature, and one contract test runs against every plugin.
- **Why two API styles:** REST lets anyone try the API with curl; RPC gives the React client typed calls. Both are thin and read the same operations list, so the core doesn't know either exists.

## Assumptions

- VAT follows the customer's delivery country; prices and payment follow their own currency, which can differ.
- A product with no price in the customer's currency isn't sold to them; there is no currency conversion.
- `allowSellingWhenOutOfStock` lets stock go below zero; otherwise a sale needs stock.
- A coupon serves one order. It is held at creation, used on payment, and released on expiry or refund.
- A refund returns stock and coupon and lowers `completedOrdersCount`; expiry raises `abandonedOrdersCount`.
- A declined card leaves the order unpaid, and the customer can try again until the deadline.
- No seed data came with the brief, so I wrote my own to the structures in sections 6.1 and 6.2 (Fena confirmed).

## Known limitations

- **A payment pending at the deadline:** the order still expires on time (spec 7.2). If the bank approves afterwards, the customer is charged and refunded automatically, rather than the order being kept open.
- **Simulated webhooks aren't signed:** a real provider's webhooks would be verified through the headers its `parseWebhook` receives.
- **No authentication:** out of scope, so anyone who knows an email can see that customer's orders.
- **Emails at least once:** a crash after sending but before marking it sent can send an email twice. Each send carries a dedupe key, so the provider can drop the repeat.
- **No cancel, no currency choice:** a customer can't cancel an unpaid order (it expires within 10 minutes) or choose a currency (it comes from their account).

## Tests

84 tests, run against a real Postgres rather than mocks, because the main risks are concurrency and transactions. Written before the code (TDD).

- **Race conditions:** two customers buying the last item, two orders taking the same products in opposite order, and a purchase racing the expiry sweep. No double sale, no deadlock.
- **Expiry:** a payment after the deadline is refused, stock comes back exactly once, and the sweep skips an order that is being paid.
- **Idempotency:** the same key creates, pays and refunds only once. Every status change run twice ends in the same state.
- **Payments with a real provider in mind:**
  - an unreachable provider leaves the payment pending, with nothing rolled back
  - the same key while pending calls once, and a second key is refused
  - the provider is called with no lock held
  - money landing after expiry is given back once
  - the retry worker resolves a pending call once, even with two workers
  - webhooks complete or decline a payment, and a repeat changes nothing
- **Money:** VAT on the discounted amount, rounding at exactly half a cent, and category coupons.
- **Emails:** a failed send doesn't affect the payment and is retried until it's sent, the wait never past 10 minutes. Two workers send each email once, and the email is sent with no lock held. Delivery reports are kept, a repeat changes nothing, and a delivered email is never sent again.
- **API:** every refusal returns its code, REST and RPC give the same answers, and bad input or a crash reveals no internals.
- **Providers:** every payment provider and email sender passes the same contract tests, including pending answers and forged webhooks.

## Production readiness

- **Environments:** separate staging and production, built from the same code and differing only by environment variables. Each release runs on staging first: same Postgres version, migrations, and providers in test mode.
- **Scaling:** run several stateless API instances behind a load balancer, and each worker as its own process. `SKIP LOCKED` already stops two workers from taking the same job.
- **Payments:** a real provider behind the same contract: payment-method tokens from its own checkout, and signed webhooks verified in `parseWebhook`.
- **Emails:** a real email service instead of console output, with its delivery and bounce webhooks verified through `parseWebhook`.
- **Security:** authentication, HTTPS, rate limiting, and a secrets manager instead of `.env`.
- **Database:** managed Postgres with backups and connection pooling. Migrations run by CI/CD before each deploy.
- **Monitoring:** logs, metrics and alerts for failed payments, emails failing for a long time, and stalled workers.

## AI-assisted development

I designed the system and made every decision: the architecture, the data model, how orders, payments, expiry and emails work, the error model, and the project structure.

I used Claude Code to research options and check them against sources, and to write the code to my design, test-first. Where it suggested something I disagreed with, I overruled it. For example, I kept our own small background worker instead of adding a job-queue library. I reviewed every change and can explain all of the code.
