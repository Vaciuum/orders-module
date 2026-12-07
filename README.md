# Orders module

The Orders module for an e-commerce app with existing customers and products: a live quote, orders that hold stock and coupon for 10 minutes, simulated card payments, automatic expiry, confirmation emails with retries, and full refunds.

| Brief                  | Part of the Orders module                                | Code                                              |
| ---------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| 7.1 Order creation     | quote, create                                            | `server/orders/`                                  |
| 7.2 Order payments     | pay, retry, expire after 10 minutes                      | `server/payments/`, `server/orders/expireOrders/` |
| 7.3 Order confirmation | the confirmation email, its retries and delivery reports | `server/notifications/`                           |
| 7.4 Refunds            | full refund and its email                                | `server/payments/refundOrder/`                    |
| 7.5 Order management   | list, view, available actions (pay, refund, cancel)      | `server/operations/`, `client/`                   |

**Stack:** Node.js + TypeScript (run natively, no build step), React + Vite, PostgreSQL, Kysely, zod, Express 5 (REST) and [`@e280/renraku`](https://github.com/e280/renraku) (RPC, a library I helped design), Biome, `node:test`.

## Setup

Needs Node.js 22.18 or newer and Docker.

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
	Browser["Browser (React app)"] --> LB["Load balancer"]
	Curl["Other clients (curl)"] --> LB
	LB --> API["API instances ×N<br/>REST, RPC, webhooks"]
	API -->|"one commit per change"| DB[("Managed PostgreSQL<br/>data + queues")]
	API -->|"charge, refund"| PayP["Payment provider"]
	subgraph Workers["Workers: separate processes"]
		Expiry["Expiry job"]
		Mail["Order confirmation worker"]
		Retry["Payment retry job"]
	end
	Workers -->|"take due rows"| DB
	Retry --> PayP
	Mail --> Email["Email service"]
	PayP -.->|"late answers"| LB
	Email -.->|"delivered or bounced"| LB
	API -.-> Logs["Logs, metrics, alerts"]
	Workers -.-> Logs
```

| Component                              | Responsibility                                                                                                                      |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Load balancer                          | HTTPS, serves the web app, spreads requests over the API instances.                                                                 |
| Adapters                               | Translate HTTP to operations. Both are built from one list, so a new operation needs no route written by hand.                      |
| Operations                             | Validate input (zod) and answer `{ ok, value }` or `{ ok: false, error: { code, … } }`.                                             |
| Order pipelines                        | Quote, create, pay, refund, expire. Each is one database transaction.                                                               |
| PostgreSQL                             | The only source of truth, and the message queue: unsent emails and pending payment calls are rows.                                  |
| Expiry job (scheduled)                 | Expires unpaid orders past their deadline and releases their stock and coupon.                                                      |
| Order confirmation worker (background) | Sends unsent emails (the confirmation, and the refund email) and retries each until it is sent, the wait doubling up to 10 minutes. |
| Payment retry job (scheduled)          | Re-sends payment calls that got no clear answer, with their original key, until the provider gives one.                             |
| Payment provider, email service        | Outside services, each behind one plugin file. Their late answers come back by webhook.                                             |

|                                             | Locally                              | In production                                 |
| ------------------------------------------- | ------------------------------------ | --------------------------------------------- |
| API, workers, database, migrations          | implemented                          | same code, run as separate processes          |
| Payment provider                            | simulated (test cards)               | a real provider behind the same contract      |
| Email                                       | simulated (printed, random failures) | a real email service behind the same contract |
| Load balancer, secrets, monitoring, backups | not present                          | needed (see Production readiness)             |

## Decisions

- **The database decides.** The client sends only what the customer wants; prices, VAT, stock and every time check come from the server and the database clock.
- **One commit per change.** Stock is taken only if enough is left, so two buyers of the last item get one order and one "sold out". Rows are always locked in the same order, so jobs never deadlock.
- **Each step is its own file, named for what it does.** A pipeline's top file lists its steps in order: `createOrder.ts` is replay → price → save → take stock → hold coupon. A folder listing shows the steps without opening a file.
- **An order holds its stock and coupon for 10 minutes.** A price preview uses the same pricing without holding anything.
- **One function makes every status change**, from one table: unpaid → paid, expired or cancelled; paid → refunded. Cancelling does what expiry does. Counters, stock, coupon, history and emails change in the same commit.
- **A payment is written down before the provider is called**, and its answer applied after. No answer isn't a decline: the retry job asks again with the same key, and late answers can also come by webhook. Money that lands after an order expired is given back.
- **Emails are queued in the payment's commit and sent later**, so a crash never loses one and a failed send never touches the payment. Each is retried until sent; delivery reports arrive by webhook.
- **Idempotency keys** on create, pay and refund: a double click does the work once.
- **Money in whole pennies and cents.** VAT is charged on the discounted amount and rounded half up (HMRC VAT Notice 700). Rates per country live in `server/policy.ts`.
- **Errors are shared codes.** The client words them, and the build fails if one is missing.
- **A real provider needs only its own API code and a translation layer:** one plugin file per provider. The core stays unchanged; its keys go in the environment.

## Trade-offs

What I built beyond the brief, and what I chose against.

| Choice                         | Why                                                                                                                                                                                                                | Chose against                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Postgres as the queue          | An email is saved in the same commit as its payment. One system to run.                                                                                                                                            | RabbitMQ, Kafka, Redis: a second system, and a payment could be saved while its email is lost. |
| Our own small worker           | A short loop over `SKIP LOCKED` does the job.                                                                                                                                                                      | A job-queue library (pg-boss, Graphile Worker): more to learn for the same thing.              |
| Payment retry job and webhooks | Real providers time out or answer later. Without them a payment could stay pending forever.                                                                                                                        | Treating a timeout as a decline: the customer could be charged for an unpaid order.            |
| Giving late money back         | The brief says an order expires at 10 minutes, so money after that goes back.                                                                                                                                      | Keeping the order open past its deadline.                                                      |
| REST and RPC                   | REST for outside clients: standard URLs and status codes. RPC for our own React app: it calls server operations by name, fully typed. Both are built from one operations list, so the second costs one small file. | REST only: our client would need its own layer of URLs and status codes for every operation.   |
| Postgres locally too           | The same database everywhere, so the tests catch real locking problems.                                                                                                                                            | SQLite locally: it locks differently, so races wouldn't show.                                  |

## Assumptions

- VAT follows the customer's delivery country; prices and payment follow their own currency, which can differ.
- A product with no price in the customer's currency isn't sold to them; there is no currency conversion.
- `allowSellingWhenOutOfStock` lets stock go below zero; otherwise a sale needs stock.
- An order line holds at most 99 of one product (`src/shared/policy.ts`), so one huge order can't push stock or totals out of range.
- A coupon serves one order. It is held at creation, used on payment, and released on expiry or refund.
- A refund returns stock and coupon and lowers `completedOrdersCount`; expiry or a cancel raises `abandonedOrdersCount`.
- A declined card leaves the order unpaid, and the customer can try again until the deadline.
- No data files came with the brief. I asked and was told to make my own, so I wrote seed data in the formats from sections 6.1 and 6.2 (`src/server/db/seed/`).

## Known limitations

- **A payment pending at the deadline:** the order still expires on time (spec 7.2). If the bank approves afterwards, the customer is charged and refunded automatically, rather than the order being kept open.
- **A pending payment blocks the order:** while a charge waits for the bank, the customer can't pay with another card or cancel. That's on purpose: it stops a second charge. The order still expires on time.
- **No email for an automatic refund:** money that arrives after an order expired is refunded, but the customer isn't emailed. Emails follow status changes, and this refund isn't one.
- **Simulated webhooks aren't signed:** anyone can send one, as the setup's curl does. A real provider's plugin checks the signature in the headers against the raw body it receives.
- **No authentication:** out of scope, so anyone who knows an email can see that customer's orders.
- **No currency choice:** a customer can't choose a currency; it comes from their account.

## Tests

The tests run against a real Postgres rather than mocks, because the main risks are concurrency and transactions. Written before the code (TDD).

- **Race conditions:** two customers buying the last item, two orders taking the same products in opposite order, and a purchase racing the expiry sweep. No double sale, no deadlock.
- **Expiry:** a payment after the deadline is refused, stock comes back exactly once, and the sweep skips an order that is being paid.
- **Cancel:** gives back stock and coupon once, counts as abandoned, and is refused for a paid order or while a payment is in flight.
- **Idempotency:** the same key creates, pays and refunds only once. Every status change run twice ends in the same state. A key reused for a different request is refused.
- **Payments with a real provider in mind:**
  - an unreachable provider leaves the payment pending, with nothing rolled back
  - the same key while pending calls once, and a second key is refused
  - the provider is called with no lock held
  - money landing after expiry is given back once
  - the retry worker resolves a pending call once, even with two workers
  - webhooks complete or decline a payment, and a repeat changes nothing
- **Money:** VAT on the discounted amount, rounding at exactly half a cent, and category coupons.
- **Emails:** a failed send doesn't affect the payment and is retried until it's sent, the wait never past 10 minutes. Two workers send each email once, and the email is sent with no lock held. Delivery reports are kept, a repeat changes nothing, and a delivered email is never sent again. An address the service refuses is marked bounced and never retried. A refund sends its own email.
- **API:** every refusal returns its code, REST and RPC give the same answers, a body that isn't JSON gets 400, and bad input or a crash reveals no internals.
- **Providers:** every payment provider and email sender passes the same contract tests, including pending answers and forged webhooks.

## Production readiness

- **Environments:** separate staging and production, built from the same code and differing only by environment variables. Each release runs on staging first: same Postgres version, migrations, and providers in test mode.
- **Traffic:** a load balancer (the cloud's own, or Caddy) in front of several API instances. The API keeps no state, so adding instances is enough.
- **Queues:** Postgres is the queue, so an email is saved in the same commit as its payment and can't get lost between two systems. A broker (RabbitMQ, Kafka) only when volume outgrows Postgres or other services need order events.
- **Payments:** a real provider behind the same contract: payment-method tokens from its own checkout, and signed webhooks verified in `parseWebhook`.
- **Emails:** a real email service that supports dedupe keys, instead of printing. The brief says not to lose notifications, which I assume matters more than a rare duplicate, so an email is retried if the worker crashes mid-send. Every send already carries a dedupe key, so the service drops that repeat. Its delivery and bounce webhooks are verified in `parseWebhook`.
- **Security:** authentication, rate limiting at the load balancer, and a secrets manager instead of `.env`.
- **Database:** managed Postgres with backups and connection pooling. Migrations run by CI/CD before each deploy.
- **Logs and alerts:** every process writes JSON log lines with the order id; the platform collects them in one searchable place (e.g. CloudWatch, Grafana Loki). Alerts for failed payments, payments or emails stuck for a long time, and stalled workers: that is where a person steps in.

## AI-assisted development

I designed the system and made every decision: the architecture, the data model, how orders, payments, expiry and emails work, the error model, and the project structure.

I used Claude Code to research options and check them against sources, and to write the code to my design, test-first. I reviewed every change and can explain all of the code.

Examples of my prompts (spelling fixed):

| Use               | My prompt                                                                                                         | What came of it                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Planning          | "The client can change anything at any time; the truth lives in the database only."                               | The client sends only what the customer wants; prices, stock and times come from the server. |
| Research          | "Please do not guess, do research."                                                                               | VAT follows HMRC VAT Notice 700: discount before VAT, round half up.                         |
| Implementing      | "Make sure to reuse what we have."                                                                                | Emails and payment retries share one step for taking the next due job.                       |
| Reviewing         | "What if it's a bad email? Then it would keep retrying, no?"                                                      | It would. Now a refused address is marked bounced and not retried.                           |
| Correcting the AI | It suggested letting a pending payment finish past the deadline. I asked: "Then what is the 10-minute timer for?" | Orders expire on time, and money that arrives later is refunded automatically.               |
| Pushing back      | An AI review suggested a job-queue library. I asked: "Why can't we write our own worker? It's a simple job."      | Kept our own: a short loop over `SKIP LOCKED`.                                               |
