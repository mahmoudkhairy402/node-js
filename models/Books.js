import Joi from "joi";
import mongoose from "mongoose";
const booksSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auther",
    required: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  cover: {
    type: String,
    required: true,
    enum: ["hardcover", "paperback", "ebook"],
  },
  genre: {
    type: String,
    required: true,
    trim: true,
  },
  publishedDate: {
    type: Date,
    required: true,
  },
  pages: {
    type: Number,
    required: true,
    min: 1,
  },
});

export const validateBook = (book) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(3).required(),
    author: Joi.string().trim().min(3).required(),
    description: Joi.string().trim().min(10).required(),
    price: Joi.number().min(0).required(),
    cover: Joi.string()
      .trim()
      .valid("hardcover", "paperback", "ebook")
      .required(),
    genre: Joi.string().trim().required(),
    publishedDate: Joi.date().required(),
    pages: Joi.number().min(1).required(),
  });

  return schema.validate(book);
};

const Books = mongoose.model("Books", booksSchema);
export default Books;
