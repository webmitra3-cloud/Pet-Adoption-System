# PawPets

PawPets is a multi-vendor pet adoption and pet product platform built with:

- Frontend: React + Tailwind CSS
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Payment: Khalti

Important business rule:

- Pets are listed for adoption only
- Products are the only items sold through checkout

## Project Structure

```text
PawPets/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      scripts/
      utils/
    .env.example
    package.json
    server.js
  frontend/
    src/
      api/
      components/
      context/
      layouts/
      pages/
        admin/
        public/
        user/
        vendor/
      services/
      utils/
    .env.example
    package.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
  .gitignore
  README.md
```

## Features

- JWT authentication with role-based redirects
- User, vendor, and admin flows
- Vendor approval before vendor login
- Admin can manage users, vendors, pets, products, orders, requests, and messages
- User cart, checkout, order history, and order tracking
- API-based conversation system
- Dashboard analytics with charts
- Khalti payment initiation and verification flow

## Role Flow

- `user` signup logs in directly and redirects to `/`
- `vendor` signup creates an account but cannot log in until approved by admin
- `admin` is not created from signup
- If a MongoDB user role is changed manually to `admin`, that account logs in as admin and is redirected to `/admin`
- Approved vendors log in and are redirected to `/vendor`
- Logged-in users do not see admin or vendor panel buttons

## Environment Setup

Create these files first:

- `backend/.env` from `backend/.env.example`
- `frontend/.env` from `frontend/.env.example`

Backend env:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pawpets
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
ADMIN_SECRET=
KHALTI_PUBLIC_KEY=your_khalti_public_key
KHALTI_SECRET_KEY=replace_with_khalti_secret_key
KHALTI_BASE_URL=https://dev.khalti.com/api/v2/epayment
KHALTI_INITIATE_URL=https://dev.khalti.com/api/v2/epayment/initiate/
KHALTI_LOOKUP_URL=https://dev.khalti.com/api/v2/epayment/lookup/
```

Frontend env:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=PawPets
```

## Install and Run

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Optional Demo Seed

To insert demo users, vendors, pets, and products:

```bash
cd backend
npm run seed
```

Demo accounts created by the seed:

- `user@pawpets.com` / `123456`
- `vendor@pawpets.com` / `123456` (approved vendor)
- `pendingvendor@pawpets.com` / `123456` (not approved)

No admin account is seeded.

To test admin flow:

1. Create a normal account from signup
2. Open MongoDB
3. Change that user document `role` to `admin`
4. Log in again
5. You will be redirected to `/admin`

## Main API Groups

- `/api/auth`
- `/api/users`
- `/api/admin`
- `/api/pets`
- `/api/products`
- `/api/adoptions`
- `/api/conversations`
- `/api/cart`
- `/api/orders`
- `/api/payments`
- `/api/dashboard`

## Khalti Flow

1. User adds products to cart
2. User submits shipping info from checkout
3. Backend calls Khalti initiate API and returns `payment_url`
4. Frontend redirects user to Khalti
5. Khalti returns to `/payment/khalti-return`
6. Frontend calls payment verification API with `pidx`
7. Backend verifies payment, creates order records, marks payment paid, and clears cart

## Notes

- Images are handled as image URLs to keep the project simple and beginner-friendly
- Chat is API-based instead of socket-heavy to keep the implementation clean and maintainable
- Profit/loss is not calculated because product cost data is not part of the schema
- Put real secrets in `backend/.env`. Keep `backend/.env.example` for structure only.
