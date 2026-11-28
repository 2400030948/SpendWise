# SpendWise frontend

React + Vite frontend for the existing SpendWise Spring Boot services. No backend
source or configuration is changed.

## Run locally

Use Node.js 20 or newer. Start the backend services and API Gateway on port
`8080`, then run:

```powershell
cd frontend
npm install
npm run dev
```

Vite forwards `/api` requests to `http://localhost:8080`, so browser API calls
use the gateway without requiring backend CORS changes. To use another gateway
address, set `VITE_API_PROXY_TARGET` before starting Vite. For a separately
hosted frontend, set `VITE_API_BASE_URL` to the gateway API base URL, including
`/api` (for example `https://api.example.com/api`).

For a Docker backend, `docker compose up --wait` waits for the gateway to reach
the services registered in Eureka before reporting startup complete. The
Compose health-check changes take effect when the stack is next safely
recreated; the backend uses in-memory H2 databases, so recreating a running
stack resets those records.

## Backend contract used

| Frontend capability | Existing endpoint |
| --- | --- |
| Register / log in | `POST /api/auth/register`, `POST /api/auth/login` |
| List / create / update / delete categories | `/api/categories` (`GET`, `POST`, `PUT /{id}`, `DELETE /{id}`) |
| List current user's expenses / create / delete | `GET /api/expenses/user/{userId}`, `POST /api/expenses`, `DELETE /api/expenses/{id}` |
| Generate / list report history | `POST /api/reports/generate/{userId}`, `GET /api/reports/user/{userId}` |

The authentication response contains `token`, `username`, and `role`. The
frontend sends `username` as `userId` for expense and report requests and adds
the JWT as a Bearer token to API calls.

The backend does **not** provide expense updates, profile/password management,
category ownership, report exports, or detailed report breakdowns. The
interface does not offer unsupported operations. Expense trends are calculated
from real expense records returned by the API; no demo financial transactions
are inserted.

## Session and local preferences

The JWT is kept in `sessionStorage` and cleared on logout or an unauthorized
API response. This supports the backend's bearer-token contract and limits the
token lifetime to the browser session; it is not equivalent to an HttpOnly
cookie, which the current backend does not issue. Theme and currency preferences
are stored locally in the browser and are not sent to the backend.
