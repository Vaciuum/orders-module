# Orders module

The Orders module for an e-commerce app with existing customers and products: a live quote, orders that hold stock and coupon for 10 minutes, simulated card payments, automatic expiry, confirmation emails with retries, and full refunds.

| Brief                  | Part of the Orders module                                | Code                                              |
| ---------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| 7.1 Order creation     | quote, create                                            | `server/orders/`                                  |
| 7.2 Order payments     | pay, retry, expire after 10 minutes                      | `server/payments/`, `server/orders/expireOrders/` |
| 7.3 Order confirmation | the confirmation email, its retries and delivery reports | `server/notifications/`                           |
| 7.4 Refunds            | full refund                                              | `server/payments/refundOrder/`                    |
| 7.5 Order management   | list, view, available actions (pay, refund, cancel)      | `server/operations/`, `client/`                   |

**Stack:** Node.js + TypeScript (run natively, no build step), React + Vite, PostgreSQL, Kysely, zod, Express 5 (REST) and [`@e280/renraku`](https://github.com/e280/renraku) (RPC, a library I helped design), Biome, `node:test`.

## Setup

Needs Node.js 26 or newer and Docker.

```sh
npm install
cp .env.example .env
npm run setup     # starts Postgres, creates the tables, adds test data
npm run dev       # starts the API, the web app and the background jobs
```

Open http://localhost:5173 and enter one of these emails:

| Customer            | Country | Currency | Coupons |
| ------------------- | ------- | -------- | ------- |
| `anna@example.ie`   | Ireland | EUR      | 3       |
| `ben@example.co.uk` | UK      | GBP      | 2       |
| `chloe@example.com` | UK      | EUR      | none    |

Pay with a test card (the pay form has a button for each):

| Card ending | Result                                       |
| ----------- | -------------------------------------------- |
| `4242`      | approved                                     |
| `0002`      | declined                                     |
| `3155`      | stays pending until the bank answers (below) |

**Make the bank answer a pending payment:** copy the `ref` shown on the order page, then run

```sh
curl -X POST localhost:3000/webhooks/payments/simulatedCard \
  -H 'content-type: application/json' \
  -d '{"reference":"<ref>","outcome":"succeeded"}'
```

**Emails** are printed in the terminal, on the `confirmations` lines. About 30% fail on purpose to show retries; set `SIMULATED_EMAIL_FAILURE_RATE=0` in `.env` to turn that off.

**Report an email as delivered:** copy the key in `[brackets]` beside the email, then run

```sh
curl -X POST localhost:3000/webhooks/notifications/email \
  -H 'content-type: application/json' \
  -d '{"dedupeKey":"<key>","status":"delivered"}'
```

**Tests:** `npm test` (uses a separate `orders_test` database). `npm run check` runs lint, types and tests.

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

- **The database decides.** The client sends only what the customer wants; prices, VAT, stock and every time check come from the server and the database clock.
- **One commit per change.** Stock is taken only if enough is left, so two buyers of the last item get one order and one "sold out". Rows are always locked in the same order, so jobs never deadlock.
- **An order holds its stock and coupon for 10 minutes.** A price preview uses the same pricing without holding anything.
- **One function makes every status change**, from one table: unpaid → paid, expired or cancelled; paid → refunded. Cancelling does what expiry does. Counters, stock, coupon, history and emails change in the same commit.
- **A payment is written down before the provider is called**, and its answer applied after. No answer isn't a decline: the retry job asks again with the same key, and late answers can also come by webhook. Money that lands after an order expired is given back.
- **Emails are queued in the payment's commit and sent later**, so a crash never loses one and a failed send never touches the payment. Each is retried until sent; delivery reports arrive by webhook.
- **Idempotency keys** on create, pay and refund: a double click does the work once.
- **Money in whole pennies and cents.** VAT is charged on the discounted amount and rounded half up (HMRC VAT Notice 700). Rates per country live in `server/policy.ts`.
- **Errors are shared codes.** The client words them, and the build fails if one is missing.
- **A real provider needs only its own API code and a translation layer:** one plugin file per provider. The core stays unchanged; its keys go in the environment.
- **Two API styles:** REST so anyone can try it with curl, RPC for typed calls from the React client. Both read the same operations list.

## Assumptions

- VAT follows the customer's delivery country; prices and payment follow their own currency, which can differ.
- A product with no price in the customer's currency isn't sold to them; there is no currency conversion.
- `allowSellingWhenOutOfStock` lets stock go below zero; otherwise a sale needs stock.
- A coupon serves one order. It is held at creation, used on payment, and released on expiry or refund.
- A refund returns stock and coupon and lowers `completedOrdersCount`; expiry or a cancel raises `abandonedOrdersCount`.
- A declined card leaves the order unpaid, and the customer can try again until the deadline.
- No seed data came with the brief, so I wrote my own.

## Known limitations

- **A payment pending at the deadline:** the order still expires on time (spec 7.2). If the bank approves afterwards, the customer is charged and refunded automatically, rather than the order being kept open.
- **Simulated webhooks aren't signed:** a real provider's webhooks would be verified through the headers its `parseWebhook` receives.
- **No authentication:** out of scope, so anyone who knows an email can see that customer's orders.
- **Emails at least once:** a crash after sending but before marking it sent can send an email twice. Each send carries a dedupe key, so the provider can drop the repeat.
- **No currency choice:** a customer can't choose a currency; it comes from their account.

## Tests

84 tests, run against a real Postgres rather than mocks, because the main risks are concurrency and transactions. Written before the code (TDD).

- **Race conditions:** two customers buying the last item, two orders taking the same products in opposite order, and a purchase racing the expiry sweep. No double sale, no deadlock.
- **Expiry:** a payment after the deadline is refused, stock comes back exactly once, and the sweep skips an order that is being paid.
- **Cancel:** gives back stock and coupon once, counts as abandoned, and is refused for a paid order or while a payment is in flight.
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
- **Traffic:** a load balancer in front (the cloud's own, or Caddy on our own servers) handles HTTPS, serves the web app, and spreads requests over several API instances. The API keeps no state, so more instances is all it takes; workers run as their own processes, and `SKIP LOCKED` stops two from taking the same job.
- **Queues:** Postgres is the queue, so an email is saved in the same commit as its payment and can't get lost between two systems. A broker (RabbitMQ, Kafka) only when volume outgrows Postgres or other services need order events.
- **Payments:** a real provider behind the same contract: payment-method tokens from its own checkout, and signed webhooks verified in `parseWebhook`.
- **Emails:** a real email service instead of console output, with its delivery and bounce webhooks verified through `parseWebhook`.
- **Security:** authentication, rate limiting at the load balancer, and a secrets manager instead of `.env`.
- **Database:** managed Postgres with backups and connection pooling. Migrations run by CI/CD before each deploy.
- **Monitoring:** logs, metrics and alerts for failed payments, emails failing for a long time, and stalled workers.

## AI-assisted development

I designed the system and made every decision: the architecture, the data model, how orders, payments, expiry and emails work, the error model, and the project structure.

I used Claude Code to research options and check them against sources, and to write the code to my design, test-first. Where it suggested something I disagreed with, I overruled it. For example, I kept our own small background worker instead of adding a job-queue library. I reviewed every change and can explain all of the code.
