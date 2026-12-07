import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  getMe,
  upgradePremium,
  forgotPassword,
  resetPassword,
  refreshAccessToken,
  logout,
} from "../controllers/authController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Stricter rate limit for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    message:
      "Too many login attempts from this IP, please try again after 15 minutes",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    message: "Too many password reset attempts. Please try again later.",
  },
});

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("phone").trim().notEmpty().withMessage("Phone number is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("shopName").trim().notEmpty().withMessage("Shop name is required"),
  ],
  register,
);

router.post(
  "/login",
  loginLimiter,
  [
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  login,
);

router.post("/refresh", refreshAccessToken);

router.post("/logout", protect, logout);

router.post("/forgot-password", forgotLimiter, forgotPassword);
router.put("/reset-password/:token", resetPassword);

router.get("/me", protect, getMe);
router.post("/upgrade-premium", protect, authorize("admin"), upgradePremium);

export default router;
