# StallSmart – Vendor Operating System

A professional web application designed to help market vendors and kiosk owners manage sales, inventory, and customer credit digitally.

## Features Included (Mock Data)

### Free Plan
- Dashboard with today's sales, total credit, low stock alerts
- Product management (up to 40 products)
- Quick New Sale (Cash or Credit)
- Credit Book with payment recording
- Basic Reports
- Single user account

### Premium Features (shown with upgrade modals)
- Unlimited products
- Advanced profit & sales reports
- Best-selling products & slow movers
- Weekly sales trends
- Low stock alerts (toggle)
- Multiple staff accounts
- Export reports
- Remove branding / higher limits

### Upgrade Triggers
- Trying to add the 41st product
- Clicking Export on Reports
- Trying to add staff in Settings
- Clicking locked advanced report sections
- Low stock notification toggle

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Then open the URL shown in the terminal (usually http://localhost:5173).

### Demo Login
- Go to `/login`
- Enter any phone number and password
- You will be taken to the Dashboard

## Tech Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- React Hook Form + Zod
- Lucide React (icons)
- Sonner (toasts)
- date-fns

## Project Structure
```
src/
├── components/
│   ├── ui/          # Button, Input, Card, Modal, Badge
│   └── layout/      # Sidebar, DashboardLayout
├── pages/           # All main pages
├── data/            # Mock data
├── lib/             # Utils
├── types/           # TypeScript interfaces
└── ...
```

## Notes for Demo
- All data is mock (in-memory). Refreshing the page resets changes.
- The current user is on the **Free Plan**. Upgrade modals will appear when hitting limits.
- To test Premium UI, change `is_premium: true` in `src/data/mockData.ts`.
