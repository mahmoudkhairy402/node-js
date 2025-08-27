import bcrypt from "bcrypt";
import User, {
  validateUserUpdate,
  validateUserDeletion,
} from "../models/Users.js";

//! GET all users - Admin only
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // لا نعرض كلمات المرور
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

//!GET Single User
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password"); // لا نعرض كلمات المرور
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

//! Update user - User can update own profile, Admin can update any
export const updateUser = async (req, res) => {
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
};

//! DELETE user - User can delete own profile, Admin can delete any
export const deleteUser = async (req, res) => {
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
};
