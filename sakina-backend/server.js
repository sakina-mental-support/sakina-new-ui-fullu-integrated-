const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();

// ================= SECURITY =================
// Set secure HTTP headers
app.use(helmet());

// Data sanitization against NoSQL query injection
// IMPORTANT: Run 'npm install express-mongo-sanitize'
try {
  const mongoSanitize = require("express-mongo-sanitize");
  app.use(mongoSanitize());
} catch (err) {
  console.warn("⚠️  express-mongo-sanitize not installed. NoSQL protection disabled.");
}


// Basic rate limiting setup
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased for development and polling
  message: { error: "Too many requests from this IP, please try again after 15 minutes" },
  standardHeaders: true, 
  legacyHeaders: false, 
});

// Apply the rate limiting middleware to all requests
app.use(limiter);

// ================= MIDDLEWARES =================
app.use(cors());
app.use(express.json());

// ================= ROUTES =================
const userRoutes = require("./routes/userRoutes");
const surveyRoutes = require("./routes/surveyRoutes");
const moodRoutes = require("./routes/moodRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");
const chatRoutes = require("./routes/chatRoutes");
const healthRoutes = require("./routes/healthRoutes");
const journalRoutes = require("./routes/journalRoutes");
const interventionRoutes = require("./routes/interventionRoutes");
const sessionRoutes = require("./routes/sessionRoutes");

app.use("/api/health", healthRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/moods", moodRoutes);
app.use("/api/users", userRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/sessions", sessionRoutes);


// ================= ROOT ROUTE =================
app.get("/", (req, res) => {
  res.send("Sakina Backend is running 🚀");
});

// ================= GLOBAL ERROR HANDLER =================
// ⚠️ لازم ييجي بعد كل الـ routes
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

// ================= MONGODB CONNECTION =================
const connectDB = async (retries = 5) => {
  const options = {
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 15000,
    maxPoolSize: 10, // Maintain up to 10 socket connections
  };

  while (retries > 0) {
    try {
      await mongoose.connect(process.env.MONGO_URI, options);
      console.log("✅ MongoDB Connected to ClusterSakina");
      return;
    } catch (err) {
      retries -= 1;
      console.error(`❌ MongoDB Connection Failed. Retries left: ${retries}`);
      console.error(`   Reason: ${err.message}`);
      if (retries === 0) {
        console.error("❌ CRITICAL: Could not connect to MongoDB. Exiting.");
        process.exit(1);
      }
      // Wait for 5 seconds before retrying
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
};


// ================= START SERVER =================
const startServer = async () => {
  await connectDB();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();