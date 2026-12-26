require("dotenv").config();
const dns = require("dns");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let memoryServer = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const envUri = (process.env.MONGODB_URI || "").trim();

  if (isServerless && !envUri) {
    throw new Error("MONGODB_URI is not set in Vercel Environment Variables.");
  }

  const defaultUri = envUri || "mongodb://127.0.0.1:27017/hostel_db";

  const connectOpts = {
    serverSelectionTimeoutMS: isServerless ? 5000 : 8000,
    connectTimeoutMS: 8000,
    socketTimeoutMS: 12000,
    maxIdleTimeMS: 30000,
    heartbeatFrequencyMS: 10000,
    maxPoolSize: 10,
  };

  try {
    if (!isServerless && defaultUri.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    console.log(`[Database] Attempting connection to MongoDB Cluster...`);
    await mongoose.connect(defaultUri, connectOpts);
    console.log(`[Database] Successfully connected to MongoDB Cluster: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return mongoose.connection;
  } catch (err) {
    if (defaultUri.startsWith("mongodb+srv://")) {
      try {
        console.warn(`[Database] Primary DNS/Atlas connect failed (${err.message}). Retrying Atlas with fallback DNS (8.8.8.8, 1.1.1.1)...`);
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(defaultUri, connectOpts);
        console.log(`[Database] Successfully connected to MongoDB Cluster: ${mongoose.connection.host}/${mongoose.connection.name}`);
        return mongoose.connection;
      } catch (retryErr) {
        err = retryErr;
      }
    }
    if (isServerless) {
      throw err;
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
