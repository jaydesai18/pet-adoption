# 🐾 PawHome — Pet Adoption Management System

A full-stack MERN application where users can browse pets, apply to adopt them, and admins manage the entire adoption workflow.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Screenshots](#screenshots)

---

## ✨ Features

### Visitor
- Browse all available pets
- Search pets by name or breed
- Filter by species, breed, and age
- View pet details
- Paginated pet listing (9 per page)

### Registered User
- Register / Login with JWT authentication
- Apply to adopt available pets
- View own adoption applications & statuses
- Receive admin notes on application decisions

### Admin
- Full pet CRUD (Add / Edit / Delete)
- Upload pet photos (file upload + URL support)
- View all adoption applications with filters
- Approve or reject applications with notes
- Automatic pet status updates (pending → adopted)
- Dashboard with live statistics

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| File Upload | Multer |
| Notifications | react-hot-toast |

---

## 📁 Project Structure

```
pet-adoption/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── petController.js
│   │   └── applicationController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT protect + adminOnly
│   │   └── upload.js         # Multer config
│   ├── models/
│   │   ├── User.js
│   │   ├── Pet.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── pets.js
│   │   ├── applications.js
│   │   └── admin.js
│   ├── uploads/              # Pet photo storage
│   ├── server.js
│   ├── seed.js               # Sample data seeder
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── Footer.js
    │   │   ├── PetCard.js
    │   │   ├── Pagination.js
    │   │   └── AdminSidebar.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Pets.js
    │   │   ├── PetDetail.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── NotFound.js
    │   │   └── admin/
    │   │       ├── AdminDashboard.js
    │   │       ├── AdminPets.js
    │   │       ├── AdminApplications.js
    │   │       └── PetForm.js
    │   ├── utils/
    │   │   └── api.js        # Axios instance + API calls
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

---

### 1. Clone the Repository



### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pet-adoption
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

Seed the database with sample data:
```bash
npm run seed
```

Start the backend:
```bash
npm run dev     # Development (nodemon)
npm start       # Production
```

The API will run at `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm start
```

The app will run at `http://localhost:3000`

---

### 🔑 Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@petadopt.com | admin123 |
| User | john@example.com | user123 |

---

## 📡 API Documentation

### Auth Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login user |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/me` | Private | Update profile |

### Pet Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/pets` | Public | Get all pets (search, filter, paginate) |
| GET | `/api/pets/:id` | Public | Get single pet |
| GET | `/api/pets/breeds` | Public | Get all unique breeds |
| POST | `/api/pets` | Admin | Create pet (multipart/form-data) |
| PUT | `/api/pets/:id` | Admin | Update pet |
| DELETE | `/api/pets/:id` | Admin | Delete pet |

**Query Parameters for GET /api/pets:**
```
?search=buddy          # Search by name/breed
?species=Dog           # Filter by species
?breed=Labrador        # Filter by breed
?maxAge=5              # Filter by max age
?status=available      # Filter by status (admin only)
?page=1&limit=9        # Pagination
```

### Application Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/applications` | User | Submit adoption application |
| GET | `/api/applications/my` | User | Get my applications |
| GET | `/api/applications` | Admin | Get all applications |
| PUT | `/api/applications/:id/review` | Admin | Approve or reject application |

### Admin Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Get dashboard statistics |
| GET | `/api/admin/users` | Admin | Get all users |

---

## 👥 User Roles

| Role | Permissions |
|------|------------|
| Visitor | Browse pets, search, filter, view details |
| User | All visitor permissions + register/login + apply for pets + view own applications |
| Admin | All user permissions + manage pets (CRUD) + review applications + update statuses |

---

## 🔒 Security Features

- JWT authentication with configurable expiry
- Role-based authorization middleware
- Password hashing with bcryptjs (10 salt rounds)
- Duplicate application prevention (DB index)
- Request validation with express-validator
- File type & size validation for uploads (5MB limit)

---

## 🌟 Bonus Features Implemented

- ✅ **Photo Upload** — Upload pet photos via file or URL
- ✅ **Automatic Status Updates** — Pet status auto-updates when applications are approved
- ✅ **Admin Notes** — Admins can leave notes for applicants
- ✅ **Dashboard Statistics** — Real-time stats for admins
- ✅ **Responsive UI** — Mobile-friendly design
- ✅ **Toast Notifications** — User-friendly success/error messages
- ✅ **Demo Quick-Login** — One-click demo credentials on login page

---

## 📄 License

MIT License — feel free to use this project for learning and development.
