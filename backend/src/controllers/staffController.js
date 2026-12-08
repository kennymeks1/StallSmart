import User from "../models/User.js";
import { validationResult } from "express-validator";

const PREMIUM_STAFF_LIMIT = 2;

// @desc    Get all staff for the shop
// @route   GET /api/staff
// @access  Private (Admin + Premium)
export const getStaff = async (req, res) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Only shop owners can manage staff" });
  }

  if (req.user.plan === "free") {
    return res.status(403).json({
      message: "Staff accounts require a Premium subscription",
      code: "PREMIUM_REQUIRED",
    });
  }

  const staff = await User.find({
    shopId: req.user._id,
    role: "staff",
    isActive: true,
  }).select("-password");

  res.json(staff);
  // const staff = await User.find({
  //   shopId: req.user._id,
  //   role: 'staff',
  // }).select('-password');

  // res.json(staff);
};

// @desc    Add a staff member
// @route   POST /api/staff
// @access  Private (Admin + Premium)
export const addStaff = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only shop owners can add staff" });
  }

  if (req.user.plan === "free") {
    return res.status(403).json({
      message: "Staff accounts require a Premium subscription",
      code: "PREMIUM_REQUIRED",
    });
  }

  // Enforce staff limit for Premium plan
  if (req.user.plan === "premium") {
    const currentStaffCount = await User.countDocuments({
      shopId: req.user._id,
      role: "staff",
      isActive: true,
    });

    if (currentStaffCount >= PREMIUM_STAFF_LIMIT) {
      return res.status(403).json({
        message: `Premium plan allows a maximum of ${PREMIUM_STAFF_LIMIT} staff accounts. Upgrade to Pro for more.`,
        code: "STAFF_LIMIT_REACHED",
      });
    }
  }

  const { name, email, phone, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ message: "Email already in use" });
  }

  const staff = await User.create({
    name,
    email,
    phone,
    password,
    role: "staff",
    shopId: req.user._id,
    shopName: req.user.shopName,
    plan: req.user.plan,
  });

  res.status(201).json({
    _id: staff._id,
    name: staff.name,
    email: staff.email,
    phone: staff.phone,
    role: staff.role,
  });
};

// @desc    Deactivate staff
// @route   PUT /api/staff/:id/deactivate
// @access  Private (Admin)
export const deactivateStaff = async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Only shop owners can manage staff",
    });
  }

  const staff = await User.findOne({
    _id: req.params.id,
    shopId: req.user._id,
    role: "staff",
    isActive: true,
  });

  if (!staff) {
    return res.status(404).json({
      message: "Active staff member not found",
    });
  }

  staff.isActive = false;
  staff.refreshTokenHash = undefined;
  staff.tokenVersion += 1;

  await staff.save({ validateBeforeSave: false });

  res.json({
    message: "Staff member deactivated successfully",
  });
};
