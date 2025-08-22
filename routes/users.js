import express from "express";
import bcrypt from "bcrypt";
const router = express.Router();
import User, {
  validateUserUpdate,
  validateUserDeletion,
} from "../models/Users.js";

import {
  verifyToken,
  verifyAdmin,
  verifyUserOrAdmin,
} from "../middlewares/verifyToken.js";

//! GET all users - Admin only
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password"); // لا نعرض كلمات المرور
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

//!GET Single User
router.get("/:id", verifyToken, verifyUserOrAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password"); // لا نعرض كلمات المرور
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

//! Update user - User can update own profile, Admin can update any
router.put("/update/:id", verifyToken, verifyUserOrAdmin, async (req, res) => {
  const { error } = validateUserUpdate(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          userName: req.body.userName,
          password: req.body.password,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
      },
      updatedBy: req.user.userName, // 📝 تسجيل من قام بالتعديل
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

//! DELETE user - User can delete own profile, Admin can delete any
router.delete(
  "/delete/:id",
  verifyToken,
  verifyUserOrAdmin,
  async (req, res) => {
    const { error } = validateUserDeletion(req.params);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    try {
      const user = await User.findByIdAndDelete(req.params.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        message: "User deleted successfully",
        deletedUser: {
          _id: user._id,
          userName: user.userName,
          email: user.email,
        },
        deletedBy: req.user.userName, // 📝 تسجيل من قام بالحذف
      });
    } catch (error) {
      res.status(500).json({ message: "Internal Server Error", error });
    }
  }
);

export default router;
