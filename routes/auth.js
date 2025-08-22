import express from "express";
import bcrypt from "bcrypt";
const router = express.Router();
import User, {
  validateUserLogin,
  validateUserRegistration,
  validateUserUpdate,
} from "../models/Users.js";
import jwt from "jsonwebtoken";

//! register route
router.post("/register", async (req, res) => {
  const { error } = validateUserRegistration(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  try {
    const newUser = new User(req.body);

    //! Hash the password before saving
    newUser.password = await bcrypt.hash(newUser.password, 10);
    await newUser.save();

    // Don't send password in response
    const userResponse = {
      _id: newUser._id,
      userName: newUser.userName,
      email: newUser.email,
      //   password: newUser.password,
      role: newUser.role,
    };

    res.status(201).json({
      message: "User registered successfully",
      user: userResponse,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error });
  }
});

//! Login route
router.post("/login", async (req, res) => {
  const { error } = validateUserLogin(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }

  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email " });
    }
    const isPassMatch = await user.comparePassword(req.body.password);
    //! or
    // const isPassMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isPassMatch) {
      return res.status(400).json({ message: "Invalid  password" });
    }

    // Login successful
    const userResponse = {
      _id: user._id,
      userName: user.userName,
      email: user.email,
      role: user.role,
    };
    const token = user.generateAuthToken(); // Assuming you have a method to generate JWT in User model
    res.status(200).json({
      message: "Login successful",
      user: userResponse,
      token: token,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error });
  }
});

export default router;
