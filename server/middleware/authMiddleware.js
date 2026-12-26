const jwt = require("jsonwebtoken");
const Auth = require("../models/Auth");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";

    const decoded = jwt.verify(token, jwtSecret);

    if (decoded.sid) {
      const authDoc = await Auth.findOne({ rollNumber: decoded.rollNumber })
        .select("activeSessionId sessionLastSeen")
        .lean();
      if (!authDoc || !authDoc.activeSessionId || authDoc.activeSessionId !== decoded.sid) {
        return res.status(401).json({
          success: false,
          code: "SESSION_TERMINATED",
          message: "Your session has ended or was logged out. Please sign in again.",
        });
      }
    }

    req.user = decoded;

    if (
      req.params.rollNumber &&
      req.params.rollNumber !== req.user.rollNumber
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this student's data",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = authMiddleware;
