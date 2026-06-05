# LUXE SHOP — Full-Stack AI E-Commerce Platform

LUXE SHOP is a modern, production-ready, full-stack AI-powered e-commerce platform built with **React.js**, **Node.js**, **Express.js**, and **MongoDB**. 

It provides an immersive shopping experience featuring a floating **Google Gemini AI Assistant**, real-time **Socket.io** tracking updates, automated inventory notifications, and a responsive glassmorphism dark-themed dashboard.

---

## Technical Features

* **🤖 AI Shopping Chatbot**: Chat in real-time with Nova (Gemini API) to search products, receive suggestions, and inquire about store policies. Includes clickable product card overlays.
* **💳 Encrypted Stripe Checkout**: Secure mock Stripe flow supporting test card inputs.
* **📦 Live Tracking Feeds**: Order fulfillment status changes emit real-time updates to tracking timelines using WebSockets.
* **⚡ Glassmorphic Theme System**: Custom vanilla CSS design tokens, smooth hover micro-animations, and Inter/Outfit Google typography.
* **🔧 Low Stock Monitor**: Proactively saves notification alerts and broadcasts warnings to control panels upon low stock events.

---

## Folder Architecture

```
c:\web\
├── client/           # React.js Vite Frontend
│   ├── src/
│   │   ├── components/  # Header, Footer, AIChatbot
│   │   ├── hooks/       # useSocket
│   │   ├── pages/       # Home, Cart, ProductListing, Checkout, Dashboards
│   │   ├── store/       # Zustand auth/cart/chat states + API configs
│   │   ├── index.css    # Premium CSS design system
│   │   └── App.jsx      # Navigation routing map
├── server/           # Express API Server
│   ├── src/
│   │   ├── controllers/ # Route business logs
│   │   ├── middleware/  # JWT auth, RateLimit, ErrorHandler
│   │   ├── models/      # User, Product, Order, Category, Review, Chat Mongoose schemas
│   │   ├── routes/      # REST API endpoints
│   │   ├── services/    # Gemini AI Assistant & inventory monitoring services
│   │   └── index.js     # Entry point & DB seed generator
└── README.md
```

---

## Quick Start Setup

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB** (Running locally on `127.0.0.1:27017` or cloud MongoDB Atlas URL)
* *Optional*: **Gemini API Key** (To power chatbot, otherwise mocks will run smoothly)

---

### Step 1: Configure Backend `.env`
1. Navigate to `/server`
2. Create `.env` file from `.env.example`
3. If you have a Gemini Key, insert it under `GEMINI_API_KEY`.
4. Ensure MongoDB is running.

---

### Step 2: Install and Start Backend
```bash
cd server
npm install
npm run dev
```
*The server will start on port `5000` and automatically seed sample electronic products (such as the NovaBook Pro laptop) if the database is empty.*

---

### Step 3: Install and Start Frontend
```bash
cd client
npm install
npm run dev
```
*Open `http://localhost:5173` in your browser.*

---

## Verifying E-Commerce Flows

1. **Authentication**: Sign up on the login page. The very first user to register is automatically elevated to the **Admin** role for testing convenience!
2. **Product Catalog**: Browse seeded electronics, filter by price boundaries, or search for tags.
3. **Cart Operations**: Click "Add to Cart", modify item count, or clear them.
4. **Checkout**: Proceed to checkout, save a shipping address, and make secure transactions using the Stripe test card:
   * **Card Number**: `4242 4242 4242 4242`
   * **Expiry / CVC**: Any future date / CVV
5. **Real-time Fulfillment Tracking**: Upon placing an order, you will be redirected to the tracking page. In another tab, log into `/admin` and dispatch/deliver the order. The tracking page will update live via Socket.io without page reload!
6. **AI Assistant**: Open the floating assistant widget at the bottom right. Prompt: *"Suggest some cool laptops to buy"*. Nova will return description messages and clickable product cards you can add directly to your cart.
