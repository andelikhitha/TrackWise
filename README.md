# TrackWise – Smart Subscription Manager

TrackWise is a full-stack subscription management application designed to help users track, manage, and monitor their recurring expenses in one place.

It provides a simple and intuitive dashboard to manage subscriptions, monitor spending, and stay organized with upcoming payment schedules.

## 🚀 Live Demo

**Live Application:** https://track-wise-zeta.vercel.app/

## ✨ Features

- User Registration and Login
- Secure Password Hashing
- JWT-Based Authentication
- Add New Subscriptions
- Edit Existing Subscriptions
- Delete Subscriptions
- View All Active Subscriptions
- Track Monthly Subscription Expenses
- Categorize Subscriptions
- Manage Subscription Billing Cycles
- Responsive User Interface

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API

**Authentication & Security**
- JSON Web Tokens (JWT)
- bcryptjs

**Deployment**
- Vercel – Frontend
- Render – Backend
- GitHub – Version Control

## 📂 Project Structure

```text
TrackWise/
│
├── client/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
│
├── server/
│   ├── server.js
│   └── package.json
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/andelikhitha/TrackWise.git
```

### 2. Navigate to the Project

```bash
cd TrackWise
```

### 3. Install Frontend Dependencies

```bash
cd client
npm install
```

### 4. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
JWT_SECRET=your_secret_key
```

For the frontend, create a `.env` file inside `client`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Run the Backend

```bash
cd server
npm start
```

### 7. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Security

- Passwords are hashed before storage.
- JWT tokens are used for authentication.
- Protected API routes require valid authentication.
- Environment variables are used for sensitive configuration.

## 🌐 Deployment

- Frontend: Vercel
- Backend: Render

## 👩‍💻 Author

**Ande Likhitha**

GitHub: https://github.com/andelikhitha

## 📌 Future Enhancements

- Interactive spending analytics
- Subscription renewal reminders
- Payment calendar
- Dark mode
- Persistent database integration
- Advanced financial insights

---

**TrackWise – Stay Organized. Track Smarter. Spend Better.**
