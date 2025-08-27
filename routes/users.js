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
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/usersController.js";

//! GET all users - Admin only
router.get("/", verifyToken, verifyAdmin, getAllUsers);

//!GET Single User
router.get("/:id", verifyToken, verifyUserOrAdmin, getUserById);

//! Update user - User can update own profile, Admin can update any
router.put("/update/:id", verifyToken, verifyUserOrAdmin, updateUser);

//! DELETE user - User can delete own profile, Admin can delete any
router.delete("/delete/:id", verifyToken, verifyUserOrAdmin, deleteUser);

export default router;
