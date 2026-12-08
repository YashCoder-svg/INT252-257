require("dotenv").config();
const dns = require("dns");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let memoryServer = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const defaultUri =
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/hostel_db";

  try {
    console.log(`[Database] Attempting connection to MongoDB Cluster...`);
    await mongoose.connect(defaultUri, { serverSelectionTimeoutMS: 12000 });
    console.log(`[Database] Successfully connected to MongoDB Cluster: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (err) {
    if (defaultUri.startsWith("mongodb+srv://")) {
      try {
        console.warn(`[Database] Primary DNS/Atlas connect failed (${err.message}). Retrying Atlas with fallback DNS (8.8.8.8, 1.1.1.1)...`);
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(defaultUri, { serverSelectionTimeoutMS: 15000 });
        console.log(`[Database] Successfully connected to MongoDB Cluster: ${mongoose.connection.host}/${mongoose.connection.name}`);
        return mongoose.connection;
      } catch (retryErr) {
        err = retryErr;
      }
    }
    console.warn(`[Database] MongoDB Cluster connection failed (${err.message}). Trying local MongoDB...`);
  }

  try {
    const localUri = "mongodb://127.0.0.1:27017/hostel_db";
    await mongoose.connect(localUri, { serverSelectionTimeoutMS: 3000 });
    console.log(`[Database] Connected to local MongoDB at ${localUri}`);
    return mongoose.connection;
  } catch (err) {
    console.warn(`[Database] Local MongoDB failed (${err.message}). Falling back to in-memory instance...`);
  }

  try {
    console.log(`[Database] Initializing in-memory MongoDB server...`);
    memoryServer = await MongoMemoryServer.create({ spawn: { timeout: 120000 } });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`[Database] Connected to in-memory MongoDB at: ${memUri}`);
    return mongoose.connection;
  } catch (err) {
    console.error(`[Database] Fatal: Failed to initialize in-memory database:`, err);
    throw err;
  }
}

async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
  }
}

module.exports = { connectDB, closeDB };
