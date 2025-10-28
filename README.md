
# COFFEE PROJECT 

Assumes that you have `npm` / `node` installed.

## App

```
npm install express axios
```

```
node app.js
```

```
http://localhost:3000
```

## Tests

```
npm install mocha chai supertest --save-dev
```

```
npm test
```



## DevOps Additions

### Feature Flags
- `ENABLE_ORDERS` (default: true) — disable/enable ordering endpoints.
- `ENABLE_PUBLIC_UI` (default: true) — toggle static UI.
- `READONLY_MODE` (default: false) — disallow writes (POST /order returns 403).

### Linting & Formatting
```bash
npm run lint
npm run format
```

### Tests & Coverage
```bash
npm test
npm run coverage
```

### GitHub Actions
- See `.github/workflows/ci.yml` for lint + test + coverage on every push/PR.

### Load Testing (k6)
```bash
# Requires k6 installed locally
ENABLE_ORDERS=true node app.js &
k6 run loadtest/coffee-smoke.js
# or against docker/nginx:
BASE_URL=http://localhost:8080 k6 run loadtest/coffee-smoke.js
```

### Containers & Load Balancer
- Build and run two app replicas behind NGINX:
```bash
docker compose up --build
# App available via NGINX at http://localhost:8080
```

### Healthcheck
- `GET /health` returns `{ status: "ok", uptime: <seconds> }`

### Local Dev
```bash
npm ci
npm run dev
# http://localhost:3000
```
