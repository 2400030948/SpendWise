# SpendWise — Corporate Financial Expense Analytics & Budget Reconciliation System

Microservices project for 24SDCS03A/R SOA Programming and Microservices.

## Architecture

| Service           | Port | Responsibility                                              |
|--------------------|------|--------------------------------------------------------------|
| Eureka Server      | 8761 | Service registry / discovery                                 |
| API Gateway        | 8080 | Single entry point, routes requests to services              |
| Auth Service       | 8081 | User registration/login, issues JWTs                         |
| Category Service   | 8082 | CRUD for expense categories                                  |
| Expense Service    | 8083 | Logs expenses; calls Category Service to validate categories |
| Report Service     | 8084 | Calls Expense Service to aggregate totals into a report      |

**Inter-service chain:** `Expense Service → Category Service` (validates category on
expense creation) and `Report Service → Expense Service` (pulls a user's expenses to
build a summary). Together this realizes the required
`Expense → Category → Report` communication path.

All calls use **Spring Cloud OpenFeign** with client-side **load balancing**
(`spring-cloud-starter-loadbalancer`) resolved through **Eureka** service names
(`category-service`, `expense-service`) — no hardcoded hosts/ports.

Each service has its own **H2 in-memory database** (zero external DB setup needed).
Each service's H2 console is at `http://localhost:<port>/h2-console`
(JDBC URL shown in that service's `application.yml`).

## Security

- **Auth Service** issues JWTs on `/api/auth/register` and `/api/auth/login`
  (BCrypt-hashed passwords, HMAC-signed JWT via `jjwt`).
- **Category, Expense, Report services** each run a `JwtAuthFilter` that validates
  the `Authorization: Bearer <token>` header on every request except
  `/h2-console/**` and `/actuator/**`.
- All services share the same `jwt.secret` (see each `application.yml`) so a token
  issued by Auth Service is trusted everywhere else.
- The Expense Service's `/api/expenses/internal/user/{userId}` endpoint is left
  unauthenticated deliberately — this is the server-to-server call Report Service
  makes; in production you'd protect this differently (e.g. an internal network,
  a shared service-to-service secret, or mTLS) rather than a user JWT.

## How to run (in order)

You need **Java 17** and **Maven** installed.

```bash
# 1. Build everything once from the root
mvn clean install -DskipTests

# 2. Start Eureka Server first, wait for it to come up (http://localhost:8761)
cd eureka-server && mvn spring-boot:run

# 3. In separate terminals, start the rest (any order, Eureka must be up first)
cd auth-service && mvn spring-boot:run
cd category-service && mvn spring-boot:run
cd expense-service && mvn spring-boot:run
cd report-service && mvn spring-boot:run

# 4. Start the gateway last
cd api-gateway && mvn spring-boot:run
```

Check `http://localhost:8761` — you should see all 5 services (gateway + 4)
registered once they're all up.

## Example flow (via the Gateway on port 8080)

```bash
# 1. Register a user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"krishna","password":"pass123","role":"USER"}'
# -> returns { "token": "...", "username": "krishna", "role": "USER" }

# Save the token, then use it as: -H "Authorization: Bearer <token>"

# 2. Create a category
curl -X POST http://localhost:8080/api/categories \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"name":"Food"}'
# -> { "categoryId": 1, "name": "Food" }

# 3. Log an expense against that category (Expense -> Category call happens here)
curl -X POST http://localhost:8080/api/expenses \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"userId":"krishna","amount":250.00,"date":"2026-08-26","categoryId":1,"description":"Lunch"}'

# 4. Generate a report (Report -> Expense call happens here)
curl -X POST http://localhost:8080/api/reports/generate/krishna \
  -H "Authorization: Bearer <token>"
# -> { "reportId": 1, "userId": "krishna", "totalExpense": 250.00, "expenseCount": 1, ... }
```

## Load balancing demo (for the viva)

Run a second instance of `category-service` on a different port to show Eureka +
the load balancer distributing requests:

```bash
cd category-service && mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8092
```

Both instances register under the same Eureka app name (`category-service`).
Expense Service's Feign client calls `category-service` by name, so
`spring-cloud-starter-loadbalancer` round-robins between the two instances
automatically — no code change needed.

## What's not implemented (out of scope for the course project)

- Docker/Kubernetes deployment manifests (task says "Deploy system" — add a
  `Dockerfile` per service if your rubric requires containerization)
- Centralized config server (Spring Cloud Config) — each service has its own
  `application.yml` instead
- Circuit breakers / resilience (Resilience4j) between services
- A real budget-threshold alerting feature (business use case mentions
  "monitor spending thresholds" — the current build tracks and reports but does
  not alert; add this to Report or a new Alert endpoint if your rubric expects it)
