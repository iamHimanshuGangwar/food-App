import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose"; 
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import chatbotRoutes from './routes/chatbot.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL || "*", // Allow frontend requests from any origin if not set
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
connectDB();

// API Routes
app.use("/api/food", foodRouter);
app.use("/images", express.static("uploads"));
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

// Chatbot API route
app.use('/api/chatbot', chatbotRoutes);

// Default route
app.get("/", (req, res) => {
    res.send("API is working!");
});

// 404 Handler for non-existing routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: "API route not found" });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
    console.error("Server Error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
});

// Graceful shutdown on process termination
process.on("SIGINT", async () => {
    console.log("Shutting down gracefully...");
    try {
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error("Error during shutdown:", error);
        process.exit(1);
    }
});


// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
