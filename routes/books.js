import express from "express";
const router = express.Router();

import Books, { validateBook } from "../models/Books.js";
import { verifyAdmin, verifyToken } from "../middlewares/verifyToken.js";

//!Get all Books
router.get("/", verifyToken, async (req, res) => {
  console.log(req.query);
  //Comparison Query Operators
  const { author, title, genre, priceMin, priceMax, price } = req.query;
  const query = {};
  if (author) query.author = author;
  if (title) query.title = { $regex: title, $options: "i" };
  if (genre) query.genre = genre;
  if (priceMin || priceMax || price) {
    query.price = {};
    if (price) query.price.$eq = Number(price);
    if (priceMin) query.price.$gte = Number(priceMin);
    if (priceMax) query.price.$lte = Number(priceMax);
    // Remove price if empty
    if (Object.keys(query.price).length === 0) delete query.price;
  }

  //!pagination
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  try {
    const books = await Books.find(query)
      .populate("author")
      .skip(skip)
      .limit(limit);
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

//!Get single book
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const book = await Books.findById(req.params.id).populate("author");
    if (book) {
      res.status(200).json(book);
    } else {
      res.status(404).json({ message: "Book not found" });
    }
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//!Get books of specific author
router.get("/author/:id", verifyToken, async (req, res) => {
  try {
    const books = await Books.find({ author: req.params.id }).populate(
      "author",
      "name -_id"
    );
    if (books.length) {
      res.status(200).json(books);
    } else {
      res.status(404).json({ message: "No books found for this author" });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});
//!delete single book
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const book = await Books.findByIdAndDelete(req.params.id);
    if (book) {
      res.status(200).json({ message: "Book deleted successfully", book });
    } else {
      res.status(404).json({ message: "Book not found" });
    }
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//!add single book
router.post("/add", verifyToken, verifyAdmin, async (req, res) => {
  const { error } = validateBook(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const book = new Books(req.body);
  try {
    await book.save();
    res.status(201).json({ book, message: "Created Successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

//!update single book
router.put("/update/:id", verifyToken, verifyAdmin, async (req, res) => {
  const { error } = validateBook(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const book = await Books.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (book) {
      res.status(200).json({ book, message: "Updated Successfully" });
    } else {
      res.status(404).json({ message: "Book not found" });
    }
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;
