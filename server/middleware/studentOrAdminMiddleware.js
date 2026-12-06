const jwt = require("jsonwebtoken");

/**
 * Allows either an authenticated Student (req.user) or an authenticated Admin (req.admin).
 * Returns 401 if no valid Bearer token is present.
 */
const studentOrAdminMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        code: "MISSING_TOKEN",
        message: "Access denied. Authentication token required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";
    const decoded = jwt.verify(token, jwtSecret);

    if (decoded.role === "admin" && decoded.adminId) {
      const email = String(decoded.email || "").toLowerCase();
      req.admin = { ...decoded, scopeGender: email === "warden_bh" ? "Male" : email === "warden_gh" ? "Female" : null, isWarden: email === "warden_bh" || email === "warden_gh" };
      return next();
    }

    if (decoded.rollNumber) {
      req.user = decoded;
      return next();
    }

    return res.status(403).json({
      success: false,
      code: "FORBIDDEN",
      message: "Invalid token claims.",
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid or expired token.",
    });
  }
};

module.exports = studentOrAdminMiddleware;
