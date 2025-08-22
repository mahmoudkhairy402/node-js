import Books from "./models/Books.js";
import { connectDB } from "./config/connectDB.js";
import { sampleBooks } from "./books.js";

connectDB();

const AssignManyBooks = async () => {
  try {
    await Books.insertMany(sampleBooks);
    console.log("Books assigned successfully");
  } catch (error) {
    console.log("Error assigning books:", error);
    process.exit(1);
  }
};
const RemoveManyBooks = async () => {
  try {
    await Books.deleteMany(); // Remove all books
    console.log("Books removed successfully");
  } catch (error) {
    console.log("Error removing books:", error);
    process.exit(1);
  }
};

//! node seeder.js assignBooks
//! node seeder.js removeBooks
//! these is argv array
console.log(process.argv);

if (process.argv[2] === "assignBooks") {
  AssignManyBooks();
} else if (process.argv[2] === "removeBooks") {
  RemoveManyBooks();
}
