import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing in backend/.env. Please provide a local MongoDB URI or a MongoDB Atlas connection string.");
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("\n=======================================================");
    console.error("  [MongoDB Connection Error]");
    console.error(`  Could not connect to: ${uri}`);
    console.error(`  Reason: ${err.message}`);
    console.error("");
    console.error("  To resolve this:");
    console.error("  1. If using local MongoDB, ensure your MongoDB service is running:");
    console.error("     net start MongoDB  (or run 'mongod')");
    console.error("  2. If using MongoDB Atlas (recommended for cloud):");
    console.error("     Set MONGODB_URI in backend/.env to your Atlas connection string:");
    console.error("     MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/sapphireiq_realestate");
    console.error("=======================================================\n");
    throw err;
  }
}
