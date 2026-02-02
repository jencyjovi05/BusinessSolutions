## Business App – Sales, Targets, Finance & Reporting

This is a full-stack web app for managing products, sales targets, daily sales, costs and financial reports.

### Tech Stack

- **Frontend**: React (Vite), TypeScript, Tailwind CSS, Axios, Recharts  
- **Backend**: Node.js, Express.js, Prisma ORM  
- **Database**: PostgreSQL

### Project Structure

- `client/` – React frontend
- `server/` – Node + Express + Prisma backend

---

## Backend Setup (`server`)

1. **Install dependencies**

```bash
cd server
npm install
```

2. **Configure PostgreSQL**

- Create a database, e.g. `business_app`.
- In `server`, create a `.env` file:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/business_app?schema=public"
PORT=4000
```

3. **Generate Prisma client & run migrations**

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Run the backend**

```bash
npm run dev
```

The API will be available at `http://localhost:4000/api`.

---

## Frontend Setup (`client`)

1. **Install dependencies**

```bash
cd client
npm install
```

2. **Run the frontend**

```bash
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

---

## Features

- **Products & Targets**
  - Create products/services with a unit price.
  - Set quantity targets per product.
  - View a table with product, price, target quantity and computed target value.

- **Sales**
  - Record daily sales (date, product, quantity).
  - Unit price auto-filled from the product (can be overridden via API if needed).
  - Sales table with quantity, unit price and total sale value.

- **Finance**
  - Record fixed and variable costs by date.
  - Summary cards showing total sales, total cost, and total profit.

- **Reports**
  - Filter by date range and product.
  - Totals for sales, cost and profit.
  - Line chart: sales over time.
  - Bar chart: profit by product (costs allocated proportionally to revenue share).

---

## Running the Full App

1. Start **backend** (`server`: `npm run dev`).
2. Start **frontend** (`client`: `npm run dev`).
3. Use the top tabs in the UI to navigate:
   - Products & Targets
   - Sales
   - Finance
   - Reports

