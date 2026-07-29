const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI from environment variables.
 * If the connection fails (e.g. placeholder URI, no local Mongo running),
 * we log a clear warning instead of crashing the whole server — this lets
 * you run and test non-DB routes (like /api/health) before MongoDB is set up.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed.");
    console.error(`   Reason: ${error.message}`);
    console.error(
      "   The server will keep running so you can still test non-DB routes."
    );
    console.error(
      "   Set MONGO_URI in server/.env once your MongoDB Atlas cluster is ready."
    );
  }
};

module.exports = connectDB;
