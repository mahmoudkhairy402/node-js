import express from "express";
import { verifyAdmin, verifyToken } from "../middlewares/verifyToken.js";
import {
  getBooks,
  getBookById,
  getBooksByAuthor,
  deleteBook,
  addBook,
  updateBook,
} from "../controllers/booksController.js";

const router = express.Router();

//!Get all Books
router.get("/", verifyToken, getBooks);

//!Get single book
router.get("/:id", verifyToken, getBookById);

//!Get books of specific author
router.get("/author/:id", verifyToken, getBooksByAuthor);
//!delete single book
router.delete("/:id", verifyToken, verifyAdmin, deleteBook);

//!add single book
router.post("/add", verifyToken, verifyAdmin, addBook);

//!update single book
router.put("/update/:id", verifyToken, verifyAdmin, updateBook);

export default router;
