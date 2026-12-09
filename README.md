# Farmers Father GH

A marketplace that connects Ghanaian farmers directly to buyers. Farmers list their produce with photos, buyers browse by farmer, add items to a cart and send an order request, and each farmer accepts or declines from their own dashboard. Payment happens in person (pay on pickup or delivery), so a buyer never pays before seeing the produce.

> **Live demo:** _[The deployed link_](https://farmers-father-gh-sv3b.vercel.app/)
> **Built for:** Codetrain Africa 6-Week Innovation Challenge

---

## The problem

Small-scale farmers struggle to find reliable buyers before harvest, so produce goes unsold. Buyers, in turn, struggle to find farmers who have the produce they want. Deals that move to WhatsApp and phone calls are also open to fraud, because money can change hands before any produce does.

## The solution

- Farmers get a storefront with their own listings, photos and stock status.
- Buyers browse farmer by farmer, search by farmer, farm, produce or location, and order from several farmers in one checkout.
- Every deal is an order on record, tied to a registered buyer and a registered farmer.
- Prices are calculated on the server, and the farmer's contact details are never shown to buyers.

---

## Features

### For farmers
- Register and log in (JWT, 7-day session), choose a preset avatar
- Add, edit and delete produce, with image upload (JPG, PNG or WebP, up to 5 MB)
- Stock status per item: Available, Sold out, Coming soon
- Dashboard with stats, filters and inline editing
- **Order requests page:** see incoming orders with the buyer's name, phone, pickup area and note, then accept or decline (with a reason)
- Accepting an order reduces stock automatically
- Edit profile and change password

### For buyers
- Register and log in at checkout (separate buyer accounts)
- Marketplace grouped by farmer, with search, suggestions, category filters and pagination
- Cart saved in the browser, grouped by farm
- One checkout can include several farmers; the system creates one order per farmer
- **My orders:** status of each order, decline reasons, and cancel while pending

### Safety
- Prices and totals are calculated by the server, never trusted from the browser
- Farmer phone and email are never returned to buyers
- Buyer and farmer tokens are separate and cannot be used on each other's routes
- Order status changes are conditional, so double clicks cannot apply twice
- Rate limiting on login and register, security headers with Helmet

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas with Mongoose 7 |
| Image storage | Cloudinary (uploads through Multer) |
| Auth | JSON Web Tokens, bcryptjs password hashing |

## How it fits together

```mermaid
flowchart LR
  B[Buyer browser] -->|React app| F[Frontend: Vite + React]
  A[Farmer browser] -->|React app| F
  F -->|/api requests with JWT| S[Backend: Express API]
  S --> M[(MongoDB Atlas)]
  S --> C[Cloudinary images]
```

**Data model**

- `Farmer`: name, farm name, phone, email, password hash, avatar, location
- `Buyer`: name, phone, email, password hash
- `Produce`: belongs to a farmer; name, category, quantity, unit, price, status, location, image
- `Order`: belongs to one buyer and one farmer; a snapshot of items and prices, pickup area, note, status (pending, accepted, declined, cancelled), and a `checkoutGroupId` shared by all orders from the same checkout

**Order flow**

1. The buyer adds items from one or more farmers to the cart and logs in or registers at checkout.
2. `POST /api/orders` loads each item from the database, rejects unavailable items or quantities above stock, and creates one order per farmer.
3. Each farmer sees only their own orders and accepts or declines. On accept, stock is reduced atomically; if any item lacks stock, the change is rolled back and the farmer gets a clear message.
4. The buyer sees the result under **My orders**.

---

## Getting started

### Requirements
- Node.js 18 or newer
- A MongoDB Atlas database (the free tier is enough)
- A Cloudinary account (the free tier is enough)

### 1. Clone and install

```bash
git clone <your-repository-url>
cd my-farmers-demo

cd backend && npm install
cd ../frontend && npm install
```

### 2. Set up the environment files

```bash
# backend
cp backend/.env.example backend/.env
# frontend (optional for local development)
cp frontend/.env.example frontend/.env
```

Fill in `backend/.env`:

| Variable | What it is |
|---|---|
| `PORT` | Server port (default 4000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | A long random secret used to sign tokens |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `CLIENT_ORIGIN` | The deployed frontend address (comma-separated if more than one) |
| `USE_GOOGLE_DNS` | Set to `true` only if your network blocks MongoDB's address lookup (for example some mobile hotspots) |

For local development, leave `VITE_API_URL` empty in the frontend; the Vite dev server forwards `/api` to `http://localhost:4000`.

**Never commit `.env` files.** They are already listed in `.gitignore`.

### 3. Run it

In two terminals:

```bash
# Terminal 1: API on http://localhost:4000
cd backend
npm run dev

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

### Production build

```bash
cd frontend && npm run build     # output in frontend/dist
cd backend && npm start          # runs: node server.js
```

When the frontend and backend are hosted separately, set `VITE_API_URL` in the frontend's build settings to the backend's address, and set `CLIENT_ORIGIN` on the backend to the frontend's address.

---

## API reference

All routes are under `/api`. "Farmer" and "Buyer" mean a valid token of that account type is required.

### Farmers: `/api/auth`
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Create a farmer account |
| POST | `/login` | Public | Log in |
| GET | `/me` | Farmer | Current profile |
| PUT | `/me` | Farmer | Update name, farm name, phone, avatar, location |
| PUT | `/password` | Farmer | Change password |

### Buyers: `/api/buyers`
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Create a buyer account |
| POST | `/login` | Public | Log in |
| GET | `/me` | Buyer | Current profile |
| PUT | `/me` | Buyer | Update name and phone |
| PUT | `/password` | Buyer | Change password |

### Produce: `/api/produce`
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | Marketplace, grouped by farmer (`?search=`, `?category=`, `?page=`) |
| GET | `/suggestions` | Public | Search suggestions (`?q=`) |
| GET | `/farmers/:farmerId` | Public | One farmer's storefront |
| GET | `/mine` | Farmer | The logged-in farmer's listings |
| POST | `/` | Farmer | Add a listing (multipart, optional image) |
| PUT | `/:id` | Farmer | Edit a listing |
| DELETE | `/:id` | Farmer | Delete a listing |

### Orders: `/api/orders`
| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/` | Buyer | Create orders (one per farmer) from `{ fulfilment, pickupArea, note, items: [{ produceId, quantity }] }` |
| GET | `/buyer` | Buyer | The buyer's orders (`?status=`, `?page=`) |
| PUT | `/:id/cancel` | Buyer | Cancel a pending order |
| GET | `/farmer` | Farmer | The farmer's incoming orders (`?status=`, `?page=`) |
| PUT | `/:id/status` | Farmer | Accept or decline a pending order |

### Errors
Errors return JSON like `{ "message": "..." }`. Validation problems return 400, missing or wrong tokens 401, state conflicts (for example an order that is no longer pending, or not enough stock) 409, and too many requests 429. Server faults return a generic message and the details stay in the server log.

---

## Project structure

```
my-farmers-demo/
├── backend/
│   ├── config/         Cloudinary setup
│   ├── controllers/    auth, buyer, produce, order logic
│   ├── middleware/     JWT checks (farmer / buyer), image upload
│   ├── models/         Farmer, Buyer, Produce, Order
│   ├── routes/         Express routers
│   └── server.js       app setup, CORS, error handler, DB connection
└── frontend/
    ├── public/         favicon and share image
    └── src/
        ├── api/        Axios clients (farmer and buyer), error messages
        ├── components/ Navbar, footer, farmer navigation, avatar picker
        ├── context/    Cart (saved in localStorage)
        └── pages/      Marketplace, storefront, cart, orders, dashboard, auth...
```

---

## Known limitations and roadmap

- **No online payment yet.** Orders are paid in person. Next step: mobile money and card payments with split payouts per farmer.
- **No phone or email verification** and **no password reset** yet; both need an SMS or email service.
- **Delivery has no fees or tracking.** Pickup and delivery are a choice on the order; costs are agreed between buyer and farmer.
- **Farmer contact is hidden from buyers** by design, to prevent off-platform scams. Whether to reveal it after an order is accepted is still an open design decision.
- Farmers are not verified yet. A "Verified farmer" badge, set manually by the platform team, is planned.
- Automated tests are not included yet.

---

## Author

Built by **LIL-KING** (Kingsley Bonsu), student at Codetrain Africa, Accra, Ghana.
