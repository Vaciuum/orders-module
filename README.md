# Orders module

Orders for an e-commerce app with existing customers and products: a live quote, orders that hold stock and coupon for 10 minutes, simulated card payments, automatic expiry, confirmation emails with retries, and full refunds.

**Stack:** Node.js + TypeScript (run natively, no build step), React + Vite, PostgreSQL, Kysely, zod, Express 5 (REST) and [`@e280/renraku`](https://github.com/e280/renraku) (RPC, a library my team built), Biome, `node:test`.

## Setup

Needs Node.js 25 or newer and Docker.

```sh
npm install
cp .env.example .env
npm run setup     # Postgres in Docker (port 5433), migrations, seed data
npm run dev       # API :3000, web app :5173, expiry worker, email worker
```

Open http://localhost:5173.

- **Customers:** `anna@example.ie` (Ireland, EUR, has coupons), `ben@example.co.uk` (UK, GBP, has coupons), `chloe@example.com` (UK, EUR).
- **Cards:** one ending `4242` is approved; one ending `0002` is declined.
- **Emails** are printed in the `email` process output. About 30% fail on purpose to show retries (`SIMULATED_EMAIL_FAILURE_RATE` in `.env`, `0` to turn off).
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
	Orders --> Pay["PaymentProvider"]
	Expiry["Expiry worker"] -->|"every minute"| DB
	Mail["Email worker"] -->|"unsent emails"| DB
	Mail --> Sender["Sender"]
```

| Component | Responsibility |
|---|---|
| Adapters | Translate HTTP to operations. Both are built from one list, so a new operation needs no route written by hand. |
| Operations | Validate input (zod) and answer `{ ok, value }` or `{ ok: false, error: { code, … } }`. |
| Order pipelines | Quote, create, pay, refund, expire. Each is one database transaction. |
| PostgreSQL | The only source of truth, and the queue for background work. |
| Expiry worker | Expires unpaid orders past their deadline and releases their stock and coupon. |
| Email worker | Sends unsent emails, retries with a doubling wait, gives up visibly after 5 attempts. |

| | Locally | In production |
|---|---|---|
| API, workers, database, migrations | implemented | same code, run as separate processes |
| Payment provider | simulated (test cards) | a real provider behind the same contract |
| Email | simulated (printed, random failures) | a real email service behind the same contract |
| Load balancer, secrets, monitoring, backups | not present | needed (see Production readiness) |

## Decisions

- **The database decides.** The client sends only intent (products, quantities, coupon); prices, VAT, totals, stock and every time check come from the server and the database clock.
- **One commit per change.** Stock is taken with a conditional update (`in_stock >= qty`), so two buyers of the last item get one order and one "sold out". The customer row is always locked before any product row, products in id order, and the coupon last, so concurrent jobs never deadlock.
- **Holds, not cart reservations.** Creating an order holds stock and coupon until `expires_at`, fixed at creation. A price preview (`quoteOrder`) uses the same pricing without holding anything.
- **Every status change goes through one function** (`transition`), driven by a table: unpaid → paid, unpaid → expired, paid → refunded. It updates counters, releases stock and coupon, records history and queues emails in the same commit.
- **Emails are written in the payment's commit and sent later.** A crash never loses one; a failed send never affects the payment. Two workers never send the same email (`SKIP LOCKED`).
- **Idempotency keys** on create, pay and refund: a double click does the work once and returns the same result.
- **Money in integer minor units.** VAT is charged on the discounted amount and rounded half up, per HMRC VAT Notice 700 §7.3.2 and §17.6. VAT rates per country (GB 20%, IE 23%) live in `server/policy.ts` with their start dates.
- **Errors are shared codes** (`shared/answer/ApiError.ts`). The server never words them; the client turns each code into a sentence, and the build fails if one is missing.
- **Providers sit behind contracts.** Adding a payment provider or email channel means adding one file to its folder; one contract test runs against every file there.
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

- **The payment provider is called while the order row is locked.** That fits an instant simulated provider. A real one needs authorise-then-capture, or an automatic refund for a charge that lands after expiry.
- **No authentication** (out of scope): anyone who knows an email can see that customer's orders.
- **Emails are at-least-once:** a crash after sending but before marking sent can repeat one. Each send carries a dedupe key for the provider to drop it.
- **A customer can't cancel an unpaid order or choose a currency.** Expiry releases the order within 10 minutes; the currency comes from the account.

## Tests

65 tests run against a real Postgres, not mocks, because the risks are concurrency and transactions. They were written before the code (TDD). Key scenarios:

- Two customers racing for the last item; orders taking the same products in opposite order; a purchase racing the expiry sweep: no double sale, no deadlock.
- A payment racing the deadline loses; stock comes back exactly once; the sweep skips an order a payment is holding.
- The same idempotency key creates, pays and refunds once; every transition run twice lands on the same end state.
- VAT on the discounted amount; rounding at exactly half a cent; category coupons.
- A failed email keeps the payment, is retried, and gives up visibly; two workers send each email once.
- Every refusal returns its code; REST and RPC give the same answers; bad input and crashes reveal no internals.
- Every payment provider and sender in its folder passes the same contract tests.

## Production readiness

- Run the API as several instances behind a load balancer (it's stateless), and the workers as their own processes. Both scale with `SKIP LOCKED`.
- Real payment and email providers: authorise and capture, webhooks for asynchronous results, and provider-side idempotency.
- Authentication, HTTPS, rate limiting, and a secrets manager instead of `.env`.
- Managed Postgres with backups, connection pooling, and migrations run by CI/CD before each deploy.
- Logs, metrics and alerts: failed payments, emails that ran out of attempts, worker loops that stop.
- UTC and synchronised clocks (NTP) on every machine; Node.js 26 LTS.

## AI-assisted development

I used Claude Code throughout: to question the requirements, research and verify, implement test-first, and review. Decisions were made in discussion, and I reviewed and can explain the code. Some representative moments:

- **Challenged:** I proposed SQLite locally and Postgres in production. The AI pointed out that SQLite locks the whole database on write, so race tests would pass locally and prove nothing. We chose Postgres everywhere.
- **Verified, not assumed:**
	- VAT rules and rates were checked against HMRC and Revenue pages.
	- "npm workspaces block undeclared imports" was tested and found false, so import boundaries moved to the linter.
	- renraku's `ExposedError` was read in its source and only carries a string, so errors became typed answers.
- **Caught in review:**
	- An AI review found a possible deadlock between order creation and the expiry sweep. We fixed the lock order and added a test.
	- My idea of deriving emails from order history was reverted once a review showed its cost grows with every order ever placed.
