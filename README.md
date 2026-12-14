# 🍕 PizzaHub — Artisan Pizza Marketplace

An end-to-end, role-based artisan pizza marketplace where customers discover hand-crafted pizzas, vendors manage their menus and unlock publishing via lifetime Stripe Premium, and administrators oversee platform quality and approvals.

* 🌐 **Live Frontend:** [https://client-pi-black-82.vercel.app](https://client-pi-black-82.vercel.app)
* ⚙️ **Live Backend API:** [https://server-alpha-one-26.vercel.app](https://server-alpha-one-26.vercel.app)

---

## 🔐 Demo Admin Credentials

Use the following administrator account to test the Admin Dashboard (pizza approvals, user/vendor management, platform analytics, and payment records):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin1@gmail.com` | `Pa$$w0rd!` |

---

## 📸 Application Screenshots

| Landing Page & Hero | Browse Menu & Filters |
| :---: | :---: |
| ![Landing Page](./screenshots/home.png) | ![Browse Menu](./screenshots/menu.png) |
| **Vendor & Admin Dashboard** | **Stripe Premium & Orders** |
| ![Dashboard](./screenshots/dashboard.png) | ![Orders & Premium](./screenshots/orders-premium.png) |

> *Tip: Replace the `./screenshots/*.png` paths above with your uploaded image links or place your four PNG screenshots inside a `screenshots/` directory at the root of your repository.*

---

## ✨ Core Features

* **Multi-Role Access Control (Customer, Vendor & Admin):** Server-verified role permissions powered by Better Auth and JWKS JWT validation across every protected endpoint.
* **Admin Moderation Workflow:** Newly created or edited vendor pizzas enter a `pending` queue and only appear on the public marketplace after explicit admin approval.
* **Server-Verified Stripe Lifetime Premium:** Vendors unlock pizza creation through a one-time Stripe Checkout flow verified server-side (`POST /api/stripe/verify-payment`) without relying on webhooks.
* **Secure Cloud Image Uploads:** Direct server-side ImgBB integration keeps API keys hidden from the browser while supporting custom pizza imagery and profile avatars.
* **Smart Avatar Fallback System:** Automatically resolves profile pictures from custom ImgBB uploads, Google OAuth avatars, or clean two-letter initials badges.
* **Adaptive Light & Dark Theme:** Smooth theme switching built with OKLCH color tokens and responsive layouts across desktop, tablet, and mobile viewports.

---

## 🧑‍💻 What Users Can Experience

### 🛒 Customers
* Browse approved artisan pizzas with category filtering (`Classic`, `Specialty`, `Vegetarian`, `Spicy`, etc.) and search.
* Place orders with quantity controls and Cash on Delivery / Demo checkout.
* Track real-time order statuses (`pending`, `accepted`, `completed`, `cancelled`) and cancel pending orders from the dashboard.
* Customize display names and upload profile photos.

### 👨‍🍳 Vendors
* Upgrade to **Lifetime Premium** via Stripe Checkout with pre-filled account details.
* Create, edit, and delete pizzas with custom descriptions, pricing, categories, and ImgBB-hosted photos.
* Monitor incoming customer orders, filter by order status, and transition orders from `pending` → `accepted` → `completed`.
* View personal revenue stats and Stripe payment history.

### 🛡️ Administrators
* Review, approve, or reject pending pizza submissions before they go live.
* Inspect platform-wide metrics (total users, premium vendors, pending pizzas, and order volume).
* Search and filter all registered users, vendors, and customers, and audit all Stripe payment records.

---

## 🛠️ Tech Stack

### Frontend
* **Framework:** Next.js (App Router) & React
* **Language:** TypeScript
* **Styling & UI:** Tailwind CSS, OKLCH Design Tokens, shadcn/ui, Hugeicons
* **Authentication Client:** Better Auth Client (`useSession`, JWT bearer tokens)
* **Notifications:** React Hot Toast

### Backend
* **Runtime & Framework:** Node.js & Express.js
* **Database:** MongoDB (Serverless-safe singleton connection pooling)
* **Authentication & Security:** Better Auth, JWKS JWT Verification, CORS
* **Payments & Media:** Stripe SDK (Checkout Sessions), ImgBB API, Multer

### Deployment
* **Hosting:** Vercel (Frontend & Serverless Express Backend)
* **Database Hosting:** MongoDB Atlas

---

## 🚀 Local Setup

1. **Clone the repositories** and install dependencies in both `client` and `server` directories:
   ```bash
   npm install