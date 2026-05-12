# RetailCo — SDET Interview Practice System

A full-stack retail e-commerce app built to practice **Senior SDET (.NET / Playwright)** interview questions.

## Stack

| Layer | Tech |
|---|---|
| Backend | Python / FastAPI (port 3001) |
| Frontend | React / Vite (port 3000) |
| Tests (TypeScript) | Playwright + TypeScript |
| Tests (C#) | Playwright + NUnit + FluentAssertions |

## Quick start

```bash
# Install dependencies
npm run install:all

# Start both servers
npm run dev
```

Frontend → http://localhost:3000  
Backend API → http://localhost:3001/api/products

## Running tests

**TypeScript (Playwright):**
```bash
npm test
```

**C# (NUnit + Playwright):**
```bash
cd tests-csharp/RetailTests
dotnet test
```

## Test payment

Use card ending in **6767** to simulate a successful payment.  
Any other card number returns a 402 Payment Declined.

## What's covered

- Product catalog — search, category filter
- Cart — add, update qty, remove
- Checkout — happy path, payment validation, stock deduction
- Orders — history, async status pipeline (pending → processing → dispatched → delivered)

## Key concepts demonstrated

- **Page Object Model** in C# with typed locators
- **API-first test seeding** — state set via HTTP, not UI clicks
- **Test seams** — `POST /api/orders/{id}/advance` simulates async event pipeline
- **Shift-left** — `data-testid` attributes agreed upfront, tests written alongside features
- **Test isolation** — `POST /api/reset` wipes state before every test
