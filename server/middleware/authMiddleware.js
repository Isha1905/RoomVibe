const jwt = require("jsonwebtoken");

/**
 * Protects routes by requiring a valid JWT in the Authorization header.
 * Expected header format: "Authorization: Bearer <token>"
 *
 * On success, attaches BOTH:
 *   - req.user = { id: <userId> }  (used by most controllers: roomController,
 *     expenseController, snapController, userController)
 *   - req.userId = <userId>        (kept for backward compatibility with
 *     authController.getMe, which was written against the original shape)
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.user = { id: decoded.id };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token invalid or expired" });
  }
};

module.exports = { protect };
