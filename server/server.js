require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const connectDB = require("./config/db");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const choreRoutes = require("./routes/choreRoutes");
const snapRoutes = require("./routes/snapRoutes");
const userRoutes = require("./routes/userRoutes");
const songRoutes = require("./routes/songRoutes");
const chatRoutes = require("./routes/chatRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const commentRoutes = require("./routes/commentRoutes");

const app = express();
const httpServer = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// ---- Socket.io ----
const io = new Server(httpServer, {
  cors: { origin: CLIENT_URL, methods: ["GET", "POST"] },
});

// Make io accessible to all controllers via req.app.get("io")
app.set("io", io);

// Auth middleware for socket connections — verify the JWT sent as a
// query param (?token=...) on connect, then join the user's personal
// notification room and the room's chat room.
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next(new Error("No token provided"));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  // Personal room for targeted notifications (bell icon updates)
  socket.join(`user:${socket.userId}`);

  // Join a specific room's chat channel
  socket.on("join_room", (roomId) => {
    socket.join(`room:${roomId}`);
  });

  socket.on("leave_room", (roomId) => {
    socket.leave(`room:${roomId}`);
  });

  socket.on("disconnect", () => {});
});

// ---- Express middleware ----
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "20mb" })); // base64 images can be large
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// ---- DB ----
connectDB();

// ---- Routes ----
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

// Room-scoped resources
app.use("/api/rooms/:roomId/expenses", expenseRoutes);
app.use("/api/rooms/:roomId/chores", choreRoutes);
app.use("/api/rooms/:roomId/snaps", snapRoutes);
app.use("/api/rooms/:roomId/song", songRoutes);
app.use("/api/rooms/:roomId/chat", chatRoutes);
app.use("/api/rooms/:roomId/comments", commentRoutes);

app.get("/", (req, res) => {
  res.send("RoomVibe API — see /api/health for status");
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 RoomVibe server running on http://localhost:${PORT}`);
});
