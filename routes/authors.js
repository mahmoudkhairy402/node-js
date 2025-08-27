import express from "express";
import { verifyAdmin, verifyToken } from "../middlewares/verifyToken.js";
import {
  getAuthors,
  getAuthorById,
  deleteAuthor,
  createAuthor,
  updateAuthor,
} from "../controllers/authorsController.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

//!Get all authors
router.get("/", verifyToken, getAuthors);

//!Get Single author
router.get("/:id", verifyToken, getAuthorById);

//!Delete new author
router.delete("/delete/:id", verifyToken, verifyAdmin, deleteAuthor);

//!Post new author
router.post(
  "/add",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  createAuthor
);

//!Update new author
router.put("/update/:id", verifyToken, verifyAdmin, updateAuthor);

export default router;
