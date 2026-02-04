````md
# 💚 SplitMint — Smart Expense Splitting App

SplitMint is a **full-stack expense splitting web application** designed to help groups manage shared expenses, calculate fair balances, and settle debts efficiently.  
It is built using **React, Node.js, Express, and MongoDB**, with a strong focus on correctness, clean UI, and practical real-world usage.

This README accurately reflects the **current implementation** of the project. No over-claims.

---

## ✨ Implemented Features

### 👥 Group & Member Management

- Create multiple expense groups
- Add participants to a group
- Edit participant names with real-time UI and backend synchronization
- Remove participants safely from a group
- Delete entire groups

---

### 💸 Expense Management

- Add expenses with the following fields:
  - Description
  - Amount
  - Paid by (single participant)
  - Split among (multiple selected participants)
- Automatic equal split calculation per participant
- Expenses are associated with a specific group

---

### 📊 Balance Engine

- Calculates **net balance per participant**
- Clearly identifies:
  - Who owes money
  - Who should receive money
- Uses a **minimal settlement algorithm** to reduce total number of payments
- Settlements can be marked as **resolved (paid)** with visual indication

---

### 🔐 Authentication & Security

- User registration and login system
- JWT-based authentication
- Protected frontend routes
- Token persistence using `localStorage`
- Password hashing using `bcrypt`

---

### 🎨 Frontend UX

- Fully responsive layout
- Styled using Tailwind CSS
- Clean dashboard and group views
- Optimistic UI updates for smoother edits
- Clear visual distinction for balances and settlements

---

## 🚀 Tech Stack

### Frontend

- React 18
- React Router DOM
- Tailwind CSS
- Fetch API

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- bcryptjs
- dotenv
- cors

---

## 🗂️ Project Structure

```text
splitmint/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Group.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
└── server/
    ├── models/
    │   ├── User.js
    │   └── Group.js
    ├── routes/
    │   ├── auth.js
    │   └── groups.js
    ├── middlewares/
    │   └── authMiddleware.js
    ├── index.js
    ├── .env
    └── package.json
```
````

---

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register`
  Registers a new user

- `POST /api/auth/login`
  Logs in a user and returns JWT

- `GET /api/auth/me`
  Returns authenticated user details

---

### Groups

- `GET /api/groups`
  Fetch all groups for logged-in user

- `GET /api/groups/:id`
  Fetch single group details

- `POST /api/groups`
  Create a new group

- `PUT /api/groups/:id`
  Update group name or data

- `DELETE /api/groups/:id`
  Delete a group

---

### Participants

- `POST /api/groups/:id/participants`
  Add participant to group

- `PUT /api/groups/:id/participants/:index`
  Update participant name (index-based)

- `DELETE /api/groups/:id/participants/:index`
  Remove participant

---

### Expenses

- `POST /api/groups/:id/expenses`
  Add a new expense to a group

---

## 📦 Installation & Setup

### Prerequisites

- Node.js ≥ 18
- MongoDB (local or MongoDB Atlas)
- npm

---

### Backend Setup

```bash
cd server
npm install
```

Create `.env` file inside `server/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/splitmint
JWT_SECRET=your_secret_key
```

Run backend server:

```bash
npm run dev
```

Backend runs on:

```
http://localhost:5000
```

---

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## 🧠 Core Logic (Concise)

- Participants stored as objects: `{ name }`
- `paidBy` and `splitAmong` store participant names (strings)
- Expense amount divided equally among selected participants
- Balances are netted to avoid circular transactions
- Settlement logic minimizes number of payments
- UI uses optimistic updates for smooth user experience

---

## 🛠️ Known Limitations

- Participants are referenced by array index instead of unique ID
- Expenses are currently session-based (not persisted in DB)
- No editing or deletion of expenses
- Single-currency support only
- No pagination, analytics, or charts

---

## 🔮 Planned Improvements

- Persist expenses in database
- Use participant IDs instead of array index
- Edit and delete expenses
- Expense summaries and charts
- Export data (CSV / PDF)
- Multi-currency support
- Improved error handling and validations

---

## 👤 Author

**Anshika Awasthi**
B.Tech — Electronics & Communication Engineering
MNNIT Allahabad

---

## 📄 License

This project is licensed under the **MIT License**.

```

```
