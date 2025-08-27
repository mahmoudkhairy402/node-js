import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import bycrpt from "bcrypt";
import User, {
  validateUserLogin,
  validateUserRegistration,
} from "../models/Users.js";

//! register controller
export const register = async (req, res) => {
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
};

//! login controller
export const login = async (req, res) => {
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
};

export const getForgetPassword = async (req, res) => {
  res.render("forgetPassword");
};

export const sendForgetPasswordLink = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Generate a password reset token and send it via email
  //!بنضيف الباسوورد عشان اللينك دا يبقي شغال لمره وحده فقط
  //!بحيث لو غير الباسوورد ف ميقدرش يسنخدك اللينك دا تاني عشان اللينك معمول علي الباس القديمه
  const secret = `${process.env.JWT_RESETPASSWORD_SECRET}${user.password}`;
  const token = jwt.sign({ id: user._id }, secret, {
    expiresIn: "5m",
  });

  const link = `http://localhost:5001/api/auth/reset-password/${user._id}/${token}`;

  const transformer = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: user.email,
    subject: "Password Reset",
    html: `<p>Click <a href="${link}">here</a> to reset your password</p>`,
  };

  transformer.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Error sending email:", error);
      return res.status(500).json({ message: "Error sending email", error });
    }
    console.log("Email sent:", info.response);
  });

  //   res.status(200).json({ message: "Password reset link sent", link });
};

export const GetResetPasswordForm = async (req, res) => {
  const { id, token } = req.params;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "Invalid user" });

  const secret = `${process.env.JWT_RESETPASSWORD_SECRET}${user.password}`;
  try {
    const payload = jwt.verify(token, secret);
    console.log("🚀 ~ resetPassword ~ payload:", payload);
    // pass id and token to the template so the form can post to the correct endpoint
    res.render("resetPassword", { email: user.email, id, token });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const resetPassword = async (req, res) => {
  const { id, token } = req.params;

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "Invalid user" });

  const secret = `${process.env.JWT_RESETPASSWORD_SECRET}${user.password}`;
  const password = req.body.password;
  if (!password || password.length < 8) {
    return res.status(400).json({
      message: "Password is required and should be at least 8 characters long",
    });
  }

  try {
    jwt.verify(token, secret);
    user.password = await bcrypt.hash(password, 10);
    await user.save();
    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
