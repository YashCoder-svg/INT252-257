const jwt = require("jsonwebtoken");

const adminMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        code: "MISSING_ADMIN_TOKEN",
        message: "Access denied. Admin token required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET || "lpu_hostel_jwt_secret_2026";
    const decoded = jwt.verify(token, jwtSecret);

    // Block Student JWT tokens attempting Admin operations (403 Negative Role Test)
    if (decoded.role !== "admin" || !decoded.adminId) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN_ROLE",
        message: "403 Forbidden: Admin role required.",
      });
    }

    const email = String(decoded.email || "").toLowerCase();
    if (email === "admin_lpu" || email === "admin@lpu.co.in") {
      return res.status(403).json({
        success: false,
        code: "CHIEF_ADMIN_REMOVED",
        message: "403 Forbidden: Chief Admin access has been removed. Use warden_bh or warden_gh.",
      });
    }
    req.admin = {
      ...decoded,
      scopeGender: email === "warden_bh" ? "Male" : email === "warden_gh" ? "Female" : null,
      isWarden: email === "warden_bh" || email === "warden_gh",
    };
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired admin token.",
    });
  }
};

module.exports = adminMiddleware;
