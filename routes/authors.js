import express from "express";
const router = express.Router();

import Authers, { validateauthor } from "../models/Authers.js";
import { verifyAdmin, verifyToken } from "../middlewares/verifyToken.js";

//!Get all authors
router.get("/", verifyToken, async (req, res) => {
  try {
    // const authers = await Authers.find().sort({name :1}).select("name address -_id");
    const authers = await Authers.find();
    res.status(200).json(authers);
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//!Get Single author
router.get("/:id", verifyToken, async (req, res) => {
  try {
    let author = await Authers.findById(req.params.id);
    if (author) {
      res.status(200).json(author);
    } else {
      res.status(404).json({ message: "author not found" });
    }
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//!Delete new author
router.delete("/delete/:id", verifyToken, verifyAdmin, async (req, res) => {
  let author = await Authers.findById(req.params.id);
  if (author) {
    // authors.splice(authors.indexOf(author), 1);
    try {
      await Authers.findByIdAndDelete(req.params.id);
      res.status(200).json({ message: "author deleted successfully" });
    } catch {
      res.status(500).json({ message: "Internal Server Error" });
    }
  } else {
    res.status(404).json({ message: "author not found" });
  }
});
//!Post new author
router.post("/add", verifyToken, verifyAdmin, async (req, res) => {
  const { error } = validateauthor(req.body);

  if (!error) {
    let author = await Authers.findOne({ email: req.body.email });
    if (author) {
      res.status(400).json({ message: "this email is already exist" });
    } else {
      try {
        let newauthor = new Authers({
          name: req.body.name,
          email: req.body.email,
          address: req.body.address,
          image: req.body.image,
        });
        await newauthor.save();
        res.status(201).json({ newauthor, message: "Created Succesfully" });
      } catch (error) {
        res.status(500).json({ message: "Internal Server Error", error });
      }
    }
  } else {
    res.status(400).json(error.details[0].message);
  }
});

//!Update new author
router.put("/update/:id", verifyToken, verifyAdmin, async (req, res) => {
  const { error } = validateauthor(req.body);
  if (error) {
    return res.status(400).json(error.details[0].message);
  }

  try {
    const author = await Authers.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: req.body.name,
          email: req.body.email,
          address: req.body.address,
          image: req.body.image,
        },
      },
      { new: true }
    );
    res
      .status(200)
      .json({ message: "author updated successfully", updatedauthor: author });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
});

export default router;
