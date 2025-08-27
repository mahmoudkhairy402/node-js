import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
export const connectDB = () => {
  mongoose
    .connect(process.env.MONGO_URL)
    .then(() => {
      console.log("Database connected successfully");
      console.log(
        "✅ CLOUDINARY_CLOUD_NAME:",
        process.env.CLOUDINARY_CLOUD_NAME
      );
      console.log("✅ MONGO_URL:", process.env.MONGO_URL);
    })
    .catch((error) => {
      console.error("Database connection error:", error);
    });
};
