import User from "../models/User.js";
import { generateToken, generateRefreshToken } from "../utils/generateToken.js";
import { validationResult } from "express-validator";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const issueRefreshToken = async (user, res) => {
  const refreshToken = generateRefreshToken(user._id, user.tokenVersion);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie("refreshToken", refreshToken, cookieOptions);
};

// @desc    Register new shop owner (Admin)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { name, email, phone, password, shopName } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "Email already registered" });
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    shopName,
    role: "admin",
    plan: "free",
  });

  if (user) {
    await issueRefreshToken(user, res);
    res.status(201).json({
      // success: true,
      // message: "Account created SuccessFully",
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      shopName: user.shopName,
      role: user.role,
      plan: user.plan,
      token: generateToken(user._id, user.tokenVersion),
    });
  } else {
    res.status(400).json({ message: "Invalid user data" });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { email, password } = req.body;

  // Find user and include password
  const user = await User.findOne({ email }).select(
    "+password +loginAttempts +lockUntil",
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (!user.isActive) {
    return res.status(403).json({
      message: "Your account has been deactivated. Contact your shop admin.",
    });
  }

  // Check if account is locked
  if (user.isLocked()) {
    const remaining = Math.ceil((user.lockUntil - Date.now()) / 60000);
    return res.status(423).json({
      message: `Account temporarily locked due to too many failed attempts. Try again in ${remaining} minute(s).`,
    });
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    await user.incLoginAttempts();
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // Successful login - reset attempts
  await user.resetLoginAttempts();
  await issueRefreshToken(user, res);

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    shopName: user.shopName,
    role: user.role,
    plan: user.plan,
    planExpiresAt: user.planExpiresAt,
    shopId: user.shopId,
    token: generateToken(user._id, user.tokenVersion),
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    shopName: user.shopName,
    role: user.role,
    plan: user.plan,
    planExpiresAt: user.planExpiresAt,
    shopId: user.shopId,
  });
};

//refresh access token
//post/api/auth/refresh
export const refreshAccessToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        message: "Refresh token missing",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id).select("+refreshTokenHash");

    if (
      !user ||
      !user.isActive ||
      decoded.tokenVersion !== user.tokenVersion ||
      !user.refreshTokenHash ||
      hashToken(token) !== user.refreshTokenHash
    ) {
      res.clearCookie("refreshToken", cookieOptions);
      return res.status(401).json({ message: "Invalid refresh session" });
    }

    // Rotate refresh token and issue a new access token
    await issueRefreshToken(user, res);

    res.json({
      token: generateToken(user._id, user.tokenVersion),
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    res.clearCookie("refreshToken", cookieOptions);

    return res.status(401).json({
      message: "Refresh session expired. Please log in again.",
    });
    // res.clearCookie("refreshToken", cookieOptions);
    // return res.status(401).json({
    //   message: "Refresh session expired. Please log in again.",
    // });
  }
};

export const logout = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $unset: { refreshTokenHash: 1 },
    $inc: { tokenVersion: 1 },
  });

  res.clearCookie("refreshToken", cookieOptions);

  res.json({ message: "Logged out successfully" });
};

// @desc    Upgrade to Premium (manual / demo payment)
// @route   POST /api/auth/upgrade-premium
// @access  Private (Admin only)
export const upgradePremium = async (req, res) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only shop owners can upgrade the plan" });
  }

  const user = await User.findById(req.user._id);

  if (user.plan === "premium" || user.plan === "pro") {
    return res.status(400).json({ message: "You are already on a paid plan" });
  }

  // Manual / demo success - grant 30 days premium
  user.plan = "premium";
  user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  await user.save();

  res.json({
    message: "Successfully upgraded to Premium!",
    plan: user.plan,
    planExpiresAt: user.planExpiresAt,
  });
};

// @desc    Forgot password - send reset email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Please provide your email" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  // Always return success message (don't reveal if email exists)
  if (!user) {
    return res.json({
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
  }

  // Generate token
  // const crypto = await import('crypto');
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Hash token before saving
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save({ validateBeforeSave: false });

  const frontendUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

  try {
    const { sendPasswordResetEmail } = await import("../utils/sendEmail.js");
    await sendPasswordResetEmail(user.email, resetUrl);

    res.json({
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    // Still return success in production feel, but log error
    console.error("Failed to send reset email:", error.message);
    res.json({
      message:
        "If an account with that email exists, a reset link has been sent.",
      // In development, we already logged the link
    });
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res) => {
  const crypto = await import("crypto");
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({ message: "Invalid or expired reset token" });
  }

  const { password } = req.body;
  if (!password || password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  // Invalidate previously issued JWTs
  user.tokenVersion += 1;
  user.refreshTokenHash = undefined;

  await user.save();

  res.json({ message: "Password reset successful. You can now log in." });
};
