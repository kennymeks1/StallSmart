# StallSmart – Full Stack Vendor Operating System

Professional full-stack application for market vendors and small shops.

## Project Structure

```
stallsmart-full/
├── backend/                 # Node.js + Express + MongoDB API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/                # React + TypeScript + Tailwind
│   ├── src/
│   └── package.json
└── README.md
```

---

## Features

### Authentication & Authorization
- Register with: Shop Name, Full Name, Email, Phone, Password
- Login with Email + Password only
- JWT authentication
- bcrypt password hashing
- Role-based access: **Admin** (shop owner) vs **Staff**
- Account lock after 5 failed login attempts (15 minutes)
- Rate limiting on login endpoint

### Roles
- **Admin (Shop Owner)**: Full access – add/edit/delete products, manage staff, upgrade plan, view everything
- **Staff**: Can view products, record sales, manage credit payments. Cannot add/edit/delete products or manage staff.

### Plans
| Plan     | Price          | Key Benefits                                      | Status      |
|----------|----------------|---------------------------------------------------|-------------|
| Free     | ₦0             | Up to 40 products, basic features                 | Active      |
| Premium  | ₦4,000 / month | Unlimited products, Staff accounts, Advanced reports | Active (manual demo payment) |
| Pro      | Future         | For bigger supermarkets                           | Coming Soon (locked) |

### Premium Upgrade (Demo)
Clicking "Subscribe / Pay Now" immediately grants Premium access for 30 days (no real payment gateway yet). Perfect for demos.

---

## Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** 
   - Local: Install MongoDB Community Edition
   - Or use **MongoDB Atlas** (free cloud)

---

## Setup Instructions

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# Local MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/stallsmart

# OR MongoDB Atlas example:
# MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/stallsmart?retryWrites=true&w=majority

JWT_SECRET=replace_this_with_a_long_random_string_at_least_32_characters
JWT_EXPIRE=7d

CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

You should see: `MongoDB Connected` and `Server running on port 5000`

### 2. Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Create environment file (optional)
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

Start the frontend:

```bash
npm run dev
```

Open the URL shown (usually http://localhost:5173)

---

## How to Use / Demo Flow

1. Go to **Register** and create a shop account
2. You will be logged in automatically as **Admin** on Free plan
3. Add products (up to 40 on Free)
4. Record sales (Cash or Credit)
5. Go to **Settings** → Upgrade to Premium (demo button)
6. After upgrade you can:
   - Add unlimited products
   - Add Staff accounts
   - Access advanced features
7. Staff accounts can login with their own email/password and only perform sales + view products

---

## Important Notes

- **Staff cannot** add, edit, or delete products (inventory control stays with the owner)
- **Staff can** record sales and record credit payments
- Product limit of 40 is enforced on the Free plan
- Login is rate-limited and accounts lock after 5 failed attempts
- All passwords are hashed with bcrypt
- JWT tokens expire after 7 days (configurable)

---

## API Overview

| Method | Endpoint                    | Access              | Description                |
|--------|-----------------------------|---------------------|----------------------------|
| POST   | /api/auth/register          | Public              | Create shop owner account  |
| POST   | /api/auth/login             | Public              | Login                      |
| GET    | /api/auth/me                | Private             | Get current user           |
| POST   | /api/auth/upgrade-premium   | Admin               | Upgrade to Premium (demo)  |
| GET    | /api/products               | Private             | List products              |
| POST   | /api/products               | Admin               | Create product             |
| PUT    | /api/products/:id           | Admin               | Update product             |
| DELETE | /api/products/:id           | Admin               | Soft delete product        |
| POST   | /api/sales                  | Admin + Staff       | Create sale                |
| GET    | /api/sales                  | Private             | List sales                 |
| GET    | /api/sales/stats            | Private             | Dashboard stats            |
| GET    | /api/customers              | Private             | List customers             |
| POST   | /api/customers/:id/payment  | Private             | Record credit payment      |
| GET    | /api/staff                  | Admin + Premium     | List staff                 |
| POST   | /api/staff                  | Admin + Premium     | Add staff                  |

---

## Troubleshooting

**MongoDB connection error**
- Make sure MongoDB is running (`mongod` or Atlas connection string is correct)
- Check the `MONGODB_URI` in `.env`

**CORS errors**
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL

**Token / Auth issues**
- Clear localStorage and login again
- Check that `JWT_SECRET` is set

---

Built for Demo Day – professional, secure, and ready to present.
