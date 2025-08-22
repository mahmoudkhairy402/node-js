import mongoose from "mongoose";

const autherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export function validateauthor(author) {
  const schema = joi.object({
    name: joi.string().trim().max(50).required(),
    email: joi.string().trim().max(100).email().required(),
    address: joi.string().trim().max(200).required(),
    image: joi.string().trim(),
  });

  return schema.validate(author);
}
const Authers = mongoose.model("Auther", autherSchema);
export default Authers;
