
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from your .env file.");
}

app.use(cors());
app.use(express.json());

const usersFile = path.join(process.cwd(), "users.json");
const dataFile = path.join(process.cwd(), "subscriptions.json");

function readFile(file) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveFile(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Please log in first." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      message: "Your session has expired. Please log in again."
    });
  }
}

app.get("/", (req, res) => {
  res.send("TrackWise API is running!");
});

// REGISTER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const users = readFile(usersFile);

    if (users.some(user => user.email === cleanEmail)) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      password: hashedPassword
    };

    users.push(newUser);
    saveFile(usersFile, users);

    if (users.length === 1) {
      const subscriptions = readFile(dataFile);
      const updated = subscriptions.map(item => ({
        ...item,
        userId: item.userId || newUser.id
      }));
      saveFile(dataFile, updated);
    }

    const token = createToken(newUser);

    res.status(201).json({
      message: "Account created successfully.",
      token,
      user: {
        id: newUser.id,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Registration failed." });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const users = readFile(usersFile);
    const user = users.find(item => item.email === cleanEmail);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Incorrect email or password."
      });
    }

    const token = createToken(user);

    res.json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login failed." });
  }
});

// CURRENT USER
app.get("/api/auth/me", authenticateToken, (req, res) => {
  const users = readFile(usersFile);
  const user = users.find(item => item.id === req.userId);

  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  res.json({
    id: user.id,
    email: user.email
  });
});

// LOGOUT
app.post("/api/auth/logout", authenticateToken, (req, res) => {
  res.json({ message: "Logged out successfully." });
});

// GET SUBSCRIPTIONS
app.get("/api/subscriptions", authenticateToken, (req, res) => {
  const subscriptions = readFile(dataFile);
  res.json(subscriptions.filter(item => item.userId === req.userId));
});

// ADD SUBSCRIPTION
app.post("/api/subscriptions", authenticateToken, (req, res) => {
  const { name, category, amount, cycle, date } = req.body;

  if (!name || !category || !amount || !cycle || !date) {
    return res.status(400).json({
      message: "Please provide all subscription details."
    });
  }

  const subscriptions = readFile(dataFile);

  const newSubscription = {
    id: Date.now(),
    userId: req.userId,
    name,
    category,
    amount: Number(amount),
    cycle,
    date
  };

  subscriptions.push(newSubscription);
  saveFile(dataFile, subscriptions);

  res.status(201).json(newSubscription);
});

// EDIT SUBSCRIPTION
app.put("/api/subscriptions/:id", authenticateToken, (req, res) => {
  const { name, category, amount, cycle, date } = req.body;

  if (!name || !category || !amount || !cycle || !date) {
    return res.status(400).json({
      message: "Please provide all subscription details."
    });
  }

  const subscriptions = readFile(dataFile);
  const id = Number(req.params.id);

  const index = subscriptions.findIndex(
    item => item.id === id && item.userId === req.userId
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Subscription not found."
    });
  }

  const updatedSubscription = {
    ...subscriptions[index],
    name,
    category,
    amount: Number(amount),
    cycle,
    date
  };

  subscriptions[index] = updatedSubscription;
  saveFile(dataFile, subscriptions);

  res.json(updatedSubscription);
});

// DELETE SUBSCRIPTION
app.delete("/api/subscriptions/:id", authenticateToken, (req, res) => {
  const subscriptions = readFile(dataFile);

  const updated = subscriptions.filter(
    item => !(
      item.id === Number(req.params.id) &&
      item.userId === req.userId
    )
  );

  if (updated.length === subscriptions.length) {
    return res.status(404).json({
      message: "Subscription not found."
    });
  }

  saveFile(dataFile, updated);

  res.json({ message: "Subscription deleted successfully." });
});

app.listen(PORT, () => {
  console.log(`TrackWise server running at http://localhost:${PORT}`);
});
