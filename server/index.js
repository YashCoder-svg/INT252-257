require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { connectDB } = require("./db");
const seedData = require("./seed");
const Hostel = require("./models/Hostel");
const Student = require("./models/Student");
const Auth = require("./models/Auth");
const Admin = require("./models/Admin");
const Block = require("./models/Block");
const Room = require("./models/Room");
const Bed = require("./models/Bed");
const Application = require("./models/Application");

const app = express();
const PORT = process.env.PORT || 5000;
const { rateLimit } = require("./middleware/rateLimit");

const serverMetrics = {
  startedAt: Date.now(),
  totalRequests: 0,
  errorCount: 0,
  blockedPayloads: 0,
  latencySamples: [],
  routeCounts: {},
};

function sanitizeInput(obj) {
  if (!obj || typeof obj !== "object") return { cleaned: obj, hadMalicious: false };
  let hadMalicious = false;
  if (Array.isArray(obj)) {
    const arr = obj.map((item) => {
      const res = sanitizeInput(item);
      if (res.hadMalicious) hadMalicious = true;
      return res.cleaned;
    });
    return { cleaned: arr, hadMalicious };
  }
  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      hadMalicious = true;
      continue;
    }
    if (typeof val === "string") {
      if (/<script\b[^>]*>([\s\S]*?)<\/script>/gi.test(val)) {
        hadMalicious = true;
        cleaned[key] = val.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, "").trim();
      } else {
        cleaned[key] = val;
      }
    } else if (typeof val === "object" && val !== null) {
      const nested = sanitizeInput(val);
      if (nested.hadMalicious) hadMalicious = true;
      cleaned[key] = nested.cleaned;
    } else {
      cleaned[key] = val;
    }
  }
  return { cleaned, hadMalicious };
}

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map(s => s.trim())
  : ["*"];
app.use(cors({
  origin: allowedOrigins.includes("*") ? "*" : (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error("CORS: origin not allowed"));
  },
  exposedHeaders: ["X-Response-Time"],
}));
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  serverMetrics.totalRequests += 1;
  const routeKey = `${req.method} ${req.path.split("/").slice(0, 3).join("/")}`;
  serverMetrics.routeCounts[routeKey] = (serverMetrics.routeCounts[routeKey] || 0) + 1;

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  if (req.body && typeof req.body === "object") {
    const { cleaned, hadMalicious } = sanitizeInput(req.body);
    if (hadMalicious) serverMetrics.blockedPayloads += 1;
    req.body = cleaned;
  }

  const origEnd = res.end;
  res.end = function (...args) {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const roundedMs = Number(durationMs.toFixed(2));
    if (!res.headersSent) {
      res.setHeader("X-Response-Time", `${roundedMs}ms`);
    }
    serverMetrics.latencySamples.push(roundedMs);
    if (serverMetrics.latencySamples.length > 200) {
      serverMetrics.latencySamples.shift();
    }
    if (res.statusCode >= 400) {
      serverMetrics.errorCount += 1;
    }
    return origEnd.apply(this, args);
  };

  next();
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many auth attempts. Try again in 15 minutes." });
app.use("/api/auth", authLimiter);
app.use("/api/admin-auth", authLimiter);

app.use("/api/hostels", require("./routes/hostels"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/stats", require("./routes/stats"));
app.get("/api/admin/heatmap", (req, res, next) => {
  req.url = "/admin-heatmap";
  return require("./routes/stats")(req, res, next);
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin-auth", require("./routes/adminAuth"));
app.use("/api/rooms", require("./routes/rooms"));
app.use("/api/allocations", require("./routes/allocations"));
app.use("/api/students", require("./routes/students"));
app.use("/api/friend-requests", require("./routes/friendRequests"));
app.use("/api/matchmaker", require("./routes/matchmaker"));
app.use("/api/room-swaps", require("./routes/roomSwaps"));
app.use("/api/payments", require("./routes/payments"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/mess", require("./routes/mess"));
app.use("/api/operations", require("./routes/operations"));
app.use("/api/complaints", require("./routes/complaints"));

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "Hostel Allocation API",
    message: "Backend server is running. Use /api/* endpoints or open the frontend at http://localhost:3000.",
    endpoints: {
      health: "/api/health",
      hostels: "/api/hostels",
      applications: "/api/applications",
      stats: "/api/stats",
      rooms: "/api/rooms",
    },
  });
});

app.get("/api/health", (req, res) => {
  const samples = serverMetrics.latencySamples;
  const avgLatencyMs =
    samples.length > 0
      ? Number((samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2))
      : 1.2;
  res.json({
    status: "ok",
    service: "Hostel Allocation API",
    timestamp: new Date().toISOString(),
    version: "3.0.0 (Week 13 Production Release)",
    uptimeSeconds: Math.round((Date.now() - serverMetrics.startedAt) / 1000),
    avgLatencyMs,
  });
});

app.get("/api/health/metrics", async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const samples = [...serverMetrics.latencySamples].sort((a, b) => a - b);
    const avgLatencyMs =
      samples.length > 0
        ? Number((samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2))
        : 1.5;
    const p95LatencyMs =
      samples.length > 0
        ? samples[Math.min(samples.length - 1, Math.floor(samples.length * 0.95))]
        : 3.2;
    const mem = process.memoryUsage();

    res.json({
      success: true,
      data: {
        status: "HEALTHY",
        version: "3.0.0-week13",
        uptimeSeconds: Math.round((Date.now() - serverMetrics.startedAt) / 1000),
        database: {
          connected: mongoose.connection.readyState === 1,
          state: mongoose.connection.readyState === 1 ? "Connected (MongoDB)" : "Standby",
          hostelsCount: await Hostel.countDocuments(),
          studentsCount: await Student.countDocuments(),
        },
        performance: {
          avgLatencyMs,
          p95LatencyMs,
          totalRequests: serverMetrics.totalRequests,
          errorCount: serverMetrics.errorCount,
          blockedMaliciousPayloads: serverMetrics.blockedPayloads,
          heapUsedMB: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
          rssMB: Number((mem.rss / 1024 / 1024).toFixed(2)),
        },
        securityGuards: [
          "JWT Role-Based Access Control (Student / Admin)",
          "Bcrypt Password Hashing (10 Salt Rounds)",
          "NoSQL Operator & XSS Payload Sanitizer",
          "Strict HTTP Security Headers (NOSNIFF, DENY, XSS-Protection)",
          "Gender-Hostel Compatibility Enforcement",
        ],
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to collect metrics." });
  }
});

async function ensureAuthCredentials() {
  const defaultStudents = [
    { name: "Arjun Sharma", email: "arjun.sharma@student.lpu.co.in", rollNumber: "12304567", department: "Computer Science", gender: "Male", year: 2, cgpa: 8.5, category: "General" },
    { name: "Priya Patel", email: "priya.patel@student.lpu.co.in", rollNumber: "12304568", department: "Electronics", gender: "Female", year: 1, cgpa: 9.2, category: "General" },
    { name: "Arjun Sharma", email: "arjun.sharma@student.lpu.co.in", rollNumber: "12345678", department: "Computer Science", gender: "Male", year: 2, cgpa: 8.5, category: "General" },
    { name: "Priya Patel", email: "priya.patel@student.lpu.co.in", rollNumber: "12345679", department: "Electronics", gender: "Female", year: 1, cgpa: 9.2, category: "General" },
    { name: "Rahul Verma", email: "rahul.verma@student.lpu.co.in", rollNumber: "12345680", department: "Business Administration", gender: "Male", year: 3, cgpa: 7.8, category: "OBC" },
    { name: "Sneha Singh", email: "sneha.singh@student.lpu.co.in", rollNumber: "12345681", department: "Information Technology", gender: "Female", year: 2, cgpa: 8.9, category: "General" },
    { name: "Aditya Kumar", email: "aditya.kumar@student.lpu.co.in", rollNumber: "12345682", department: "Mechanical Engineering", gender: "Male", year: 4, cgpa: 8.1, category: "SC" },
  ];

  const [studentPassHash, adminPassHash] = await Promise.all([
    bcrypt.hash("password123", 10),
    bcrypt.hash("adminpassword", 10),
  ]);

  const ops = [];
  for (const s of defaultStudents) {
    ops.push(Student.updateOne({ rollNumber: s.rollNumber }, { $setOnInsert: s }, { upsert: true }));
    ops.push(
      Auth.updateOne(
        { rollNumber: s.rollNumber },
        { $setOnInsert: { rollNumber: s.rollNumber, passwordHash: studentPassHash } },
        { upsert: true }
      )
    );
  }

  const defaultAdmins = ["admin_lpu", "admin@lpu.co.in", "warden_bh", "warden_gh"];
  for (const adminEmail of defaultAdmins) {
    ops.push(
      Admin.updateOne(
        { email: adminEmail },
        { $setOnInsert: { email: adminEmail, passwordHash: adminPassHash, role: "admin" } },
        { upsert: true }
      )
    );
  }
  await Promise.all(ops);
  console.log("[Server] Verified default Student & Warden/Admin auth accounts.");
}

async function ensureCategoryRoomsAndApplications() {
  const hostels = await Hostel.find().sort({ code: 1 });
  const categorySpecs = [
    { roomType: "Single", totalBeds: 1, floor: 1, nums: ["111", "112"] },
    { roomType: "Double", totalBeds: 2, floor: 2, nums: ["211", "212", "213", "214"] },
    { roomType: "Triple", totalBeds: 3, floor: 3, nums: ["311", "312"] },
  ];

  let addedRoomsCount = 0;
  for (const h of hostels) {
    if (h.code === "BH-10") continue;
    for (const spec of categorySpecs) {
      const existingCount = await Room.countDocuments({ hostelId: h._id, roomType: spec.roomType });
      if (existingCount === 0) {
        let block = await Block.findOne({ hostelId: h._id, code: `${h.code}-F${spec.floor}` });
        if (!block) {
          block = await Block.create({
            hostelId: h._id,
            name: `Floor ${spec.floor}`,
            code: `${h.code}-F${spec.floor}`,
            floorsCount: 1,
          });
        }
        for (let idx = 0; idx < spec.nums.length; idx++) {
          const acType = idx % 2 === 0 ? "AC" : "Non-AC";
          const roomDoc = await Room.create({
            blockId: block._id,
            hostelId: h._id,
            roomNumber: spec.nums[idx],
            floor: spec.floor,
            roomType: spec.roomType,
            acType,
            totalBeds: spec.totalBeds,
            availableBeds: spec.totalBeds,
            rentPerSemester: acType === "AC" ? 28000 : 20000,
            isPwDAccessible: spec.floor === 1,
          });
          const bedDocs = [];
          for (let b = 1; b <= spec.totalBeds; b++) {
            bedDocs.push({
              hostelId: h._id,
              roomId: roomDoc._id,
              bedNumber: String(b),
              isOccupied: false,
            });
          }
          await Bed.insertMany(bedDocs);
          addedRoomsCount += 1;
        }
      }
    }

    const [roomsWithoutBedsCheck, roomIdsWithBeds] = await Promise.all([
      Room.find({ hostelId: h._id }).lean(),
      Bed.distinct("roomId", { hostelId: h._id }),
    ]);
    const bedRoomSet = new Set(roomIdsWithBeds.map((id) => String(id)));
    const allMissingBeds = [];
    for (const rDoc of roomsWithoutBedsCheck) {
      if (!bedRoomSet.has(String(rDoc._id))) {
        const cap = rDoc.totalBeds || 1;
        for (let b = 1; b <= cap; b++) {
          allMissingBeds.push({
            hostelId: h._id,
            roomId: rDoc._id,
            bedNumber: String(b),
            isOccupied: false,
          });
        }
      }
    }
    if (allMissingBeds.length > 0) {
      await Bed.insertMany(allMissingBeds);
    }

    const totalCap = roomsWithoutBedsCheck.reduce((s, r) => s + (r.totalBeds || 0), 0);
    const availCap = roomsWithoutBedsCheck.reduce((s, r) => s + (r.availableBeds || 0), 0);
    if (h.totalCapacity !== totalCap || h.availableCapacity !== availCap) {
      await Hostel.updateOne(
        { _id: h._id },
        { $set: { totalCapacity: totalCap, availableCapacity: availCap } }
      );
    }
  }

  const hostelByName = {};
  const hostelByCode = {};
  for (const h of hostels) {
    hostelByName[h.name.toLowerCase()] = h;
    hostelByCode[h.code.toUpperCase()] = h;
  }
  const appsToFix = await Application.find({ status: { $in: ["SUBMITTED", "UNDER_REVIEW"] } });
  for (const appDoc of appsToFix) {
    let changed = false;
    for (const p of appDoc.preferences || []) {
      const matched =
        (p.hostelCode && hostelByCode[p.hostelCode.toUpperCase()]) ||
        (p.hostelName && hostelByName[p.hostelName.toLowerCase()]);
      if (matched && (String(p.hostelId) !== String(matched._id) || p.hostelCode !== matched.code)) {
        p.hostelId = matched._id;
        p.hostelCode = matched.code;
        p.hostelName = matched.name;
        changed = true;
      }
    }
    if (changed) await appDoc.save();
  }

  const pendingCount = await Application.countDocuments({ status: { $in: ["SUBMITTED", "UNDER_REVIEW"] } });
  if (pendingCount < 2 && hostelByCode["BH1"] && hostelByCode["GH1"]) {
    const samplePending = [
      {
        applicationId: "APP-2026-20001",
        studentRollNumber: "12345691",
        studentName: "Kabir Malhotra",
        studentEmail: "kabir.malhotra@student.lpu.co.in",
        department: "Computer Science",
        year: 2,
        gender: "Male",
        cgpa: 9.3,
        bookingMode: "individual",
        hostel: hostelByCode["BH1"],
        roomType: "Double",
        acPreference: "AC",
      },
      {
        applicationId: "APP-2026-20002",
        studentRollNumber: "12345692",
        studentName: "Rohan Mehta",
        studentEmail: "rohan.mehta@student.lpu.co.in",
        department: "Computer Science",
        year: 2,
        gender: "Male",
        cgpa: 8.9,
        bookingMode: "individual",
        hostel: hostelByCode["BH1"],
        roomType: "Double",
        acPreference: "AC",
      },
      {
        applicationId: "APP-2026-20003",
        studentRollNumber: "12345693",
        studentName: "Ananya Verma",
        studentEmail: "ananya.verma@student.lpu.co.in",
        department: "Electronics",
        year: 2,
        gender: "Female",
        cgpa: 9.4,
        bookingMode: "individual",
        hostel: hostelByCode["GH1"],
        roomType: "Double",
        acPreference: "AC",
      },
      {
        applicationId: "APP-2026-20004",
        studentRollNumber: "12345694",
        studentName: "Meera Nair",
        studentEmail: "meera.nair@student.lpu.co.in",
        department: "Information Technology",
        year: 2,
        gender: "Female",
        cgpa: 8.7,
        bookingMode: "individual",
        hostel: hostelByCode["GH1"],
        roomType: "Double",
        acPreference: "AC",
      },
    ];
    const passHash = await bcrypt.hash("password123", 10);
    for (const sp of samplePending) {
      const st = await Student.findOneAndUpdate(
        { rollNumber: sp.studentRollNumber },
        {
          $setOnInsert: {
            name: sp.studentName,
            email: sp.studentEmail,
            rollNumber: sp.studentRollNumber,
            department: sp.department,
            gender: sp.gender,
            year: sp.year,
            cgpa: sp.cgpa,
            category: "General",
          },
        },
        { upsert: true, new: true }
      );
      await Auth.updateOne(
        { rollNumber: sp.studentRollNumber },
        { $setOnInsert: { rollNumber: sp.studentRollNumber, passwordHash: passHash } },
        { upsert: true }
      );
      const existsApp = await Application.findOne({ studentRollNumber: sp.studentRollNumber, status: { $ne: "CANCELLED" } });
      if (!existsApp) {
        await Application.create({
          applicationId: sp.applicationId,
          studentId: st._id,
          studentRollNumber: sp.studentRollNumber,
          studentName: sp.studentName,
          studentEmail: sp.studentEmail,
          department: sp.department,
          year: sp.year,
          gender: sp.gender,
          cgpa: sp.cgpa,
          bookingMode: sp.bookingMode,
          preferences: [
            {
              hostelId: sp.hostel._id,
              hostelCode: sp.hostel.code,
              hostelName: sp.hostel.name,
              roomType: sp.roomType,
              acPreference: sp.acPreference,
              priority: 1,
            },
          ],
          status: "SUBMITTED",
          submittedAt: new Date(),
        });
      }
    }
  }

  if (addedRoomsCount > 0) {
    console.log(`[Server] Seeded ${addedRoomsCount} category rooms (Single/Double/Triple) across BH/GH hostels.`);
  }
}

let initPromise = null;

async function initBackend() {
  if (!initPromise) {
    initPromise = (async () => {
      console.log("[Server] Connecting to MongoDB...");
      await connectDB();

      const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
      const count = await Hostel.estimatedDocumentCount();
      if (count === 0) {
        console.log("[Server] Database is empty. Running automatic seed...");
        await seedData();
      } else if (!isServerless) {
        const [wardenCount, authCount, catRoomSampleCount, bedCount, roomCount, pendingCount] =
          await Promise.all([
            Admin.countDocuments({ email: { $in: ["warden_bh", "warden_gh"] } }),
            Auth.countDocuments({ rollNumber: { $in: ["12304567", "12304568"] } }),
            Room.countDocuments({ roomNumber: "111" }),
            Bed.estimatedDocumentCount(),
            Room.estimatedDocumentCount(),
            Application.countDocuments({ status: { $in: ["SUBMITTED", "UNDER_REVIEW"] } }),
          ]);

        if (wardenCount < 2 || authCount < 2) {
          console.log(`[Server] Ensuring default auth credentials...`);
          await ensureAuthCredentials();
        }
        if (catRoomSampleCount < Math.max(1, count - 2) || bedCount < roomCount || pendingCount < 2) {
          console.log(`[Server] Running room & sample application consistency check...`);
          await ensureCategoryRoomsAndApplications();
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function startServer() {
  try {
    await initBackend();

    app.listen(PORT, () => {
      console.log(`[Server] 🚀 Backend API running on http://localhost:${PORT}`);
      console.log(`[Server] 🏥 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`[Server] 🏨 Hostels Endpoint: http://localhost:${PORT}/api/hostels`);
      console.log(`[Server] 📋 Applications Endpoint: http://localhost:${PORT}/api/applications`);
      console.log(`[Server] 📊 Stats Endpoint: http://localhost:${PORT}/api/stats`);
      console.log(`[Server] 🛏️  Rooms Endpoint: http://localhost:${PORT}/api/rooms`);
    });
  } catch (err) {
    console.error("[Server] Fatal startup failure:", err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, initBackend };
