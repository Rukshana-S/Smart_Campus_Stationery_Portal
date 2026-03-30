# 🎓 Smart Campus Stationery Portal

A full-stack web application for managing stationery and snack requests within a campus. Students can request items using a digital wallet, while administrators handle inventory, approvals, and transactions efficiently.

---

## 📌 Problem Statement

In many campuses, the distribution of stationery items and snacks is handled manually, creating several challenges:

- Lack of transparency in item distribution
- Difficulty in tracking student purchases and balances
- Manual errors in maintaining records
- No centralized system for approvals and inventory
- Time-consuming administrative processes

This project provides a **centralized digital solution** to automate item requests, approvals, inventory tracking, and wallet management.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL (pg / node-postgres) |
| Auth | JWT (JSON Web Tokens) |

---

## 🚀 Setup & Installation

### 1. Database

```sql
CREATE DATABASE smart_campus_db;
-- Then run: backend/config/setup.sql
```

### 2. Backend

```bash
cd backend
npm install
# Edit backend/.env with your DB credentials and JWT_SECRET
npm start
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 📡 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register student |

### Items
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/items | Get all items |
| POST | /api/items/add | Add item (admin) |
| PUT | /api/items/:id | Update item (admin) |
| DELETE | /api/items/:id | Delete item (admin) |

### Requests
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/requests | All requests (admin) |
| GET | /api/requests/my | Student's requests |
| POST | /api/requests | Create request |
| PUT | /api/requests/:id/approve | Approve request |
| PUT | /api/requests/:id/status | Update status |
| PUT | /api/requests/:id/issue | Issue item |

### Balance & Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/balance/wallet-history | Student wallet history |
| POST | /api/balance/add | Add balance (amenity admin) |
| GET | /api/users | All users (admin) |
| GET | /api/users/stats | Dashboard stats |

### Analytics
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/categories | All categories |
| GET | /api/analytics/low-stock | Low stock items |
| GET | /api/analytics/top-selling | Top selling items |
| GET | /api/analytics/transactions | Recent transactions |

---

## ✨ Features

### 👨‍🎓 Student
- Register and login
- Browse available items with search and filters
- Submit item requests
- View request history and status
- Check wallet balance and transaction history

### 🏪 Stationery Admin
- Manage inventory (add, update, delete items)
- Approve or reject student requests
- Issue items to students
- Monitor low stock alerts
- View top selling products and recent transactions

### 💰 Amenity Admin
- Add balance to student wallets
- Set student wallet balance
- Track all balance transactions

---

## 🗄️ Database Tables

| Table | Description |
|-------|-------------|
| users | Students and admin accounts |
| items | Stationery and snack inventory |
| categories | Item categories |
| requests | Student item requests |
| transactions | Issued item records |
| balance_logs | Wallet recharge history |
| failed_purchases | Insufficient balance attempts |

---

## 🔄 Workflow

```
Student logs in
      ↓
Browses available items
      ↓
Submits a request
      ↓
Admin reviews → Approves / Rejects
      ↓
Admin issues item
      ↓
Student balance deducted
      ↓
Transaction recorded
```

---

## 📁 Project Structure

```
Smart-Campus-Stationery-Portal/
│
├── backend/
│   ├── config/          # DB connection & SQL scripts
│   ├── controllers/     # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & error handling
│   ├── utils/           # JWT token generator
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, modals, guards
│   │   ├── pages/       # All page components
│   │   ├── context/     # Auth & Cart context
│   │   └── services/    # Axios API service
│   ├── public/
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🔮 Future Improvements

- 📱 Mobile responsiveness
- 🔔 Notification system
- 📊 Advanced analytics dashboard
- 💳 Online payment integration

---

## 👩‍💻 Author

**Rukshana S**  
Computer Science Engineering Student

---

## 📝 Conclusion

This project demonstrates a complete full-stack implementation for managing campus inventory and request workflows. It improves **efficiency**, **transparency**, and **automation** compared to traditional manual systems.
