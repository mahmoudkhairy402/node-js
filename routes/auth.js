import express from "express";
import {
  register,
  login,
  getForgetPassword,
  sendForgetPasswordLink,
  GetResetPasswordForm,
  resetPassword,
} from "../controllers/authController.js";

const router = express.Router();

//! register route
router.post("/register", register);

//! Login route
router.post("/login", login);

//! forget password route
router.get("/forget-password", getForgetPassword);
router.post("/forget-password", sendForgetPasswordLink);
router.get("/reset-password/:id/:token", GetResetPasswordForm);
router.post("/reset-password/:id/:token", resetPassword);

export default router;
