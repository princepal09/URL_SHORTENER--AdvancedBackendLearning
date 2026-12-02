# One-time Pro payment

Free accounts can create 5 URLs total, with no monthly reset. Pro accounts can
create unlimited URLs after a one-time upgrade. Existing links keep working.
The creation repository locks the user's database row, checks usage, and inserts
the link in one transaction so concurrent requests cannot bypass the allowance.

The dashboard calls Express directly with credentialed Axios requests. Configure
`FRONTEND_URL` in the backend and `NEXT_PUBLIC_API_URL` in the frontend. Locally,
use `localhost` for both apps so Next.js Proxy sees the backend's HTTP-only access
cookie. Deployed frontend/backend subdomains must share their parent cookie
domain with `COOKIE_DOMAIN`; unrelated domains cannot share the Proxy cookie.

## Endpoints

- `GET /api/v1/url/usage`: authenticated account's allowance.
- `GET /api/v1/payment/plan`: authoritative Pro price.
- `POST /api/v1/payment/create-order`: creates the Razorpay checkout order.
- `POST /api/v1/payment/verify`: verifies signature, ownership, amount, currency,
  and captured status before activating Pro in a transaction.

All endpoints above require authentication. Razorpay credentials stay in the
backend. Configure automatic capture in Razorpay and use test keys for testing.

The frontend opens Checkout and sends its success response to the verify
endpoint. Failed confirmation can be retried without another payment while the
page remains open. There is no webhook or automatic reconciliation. Closing or
reloading the page before verification can leave a captured payment pending in
the local database.
