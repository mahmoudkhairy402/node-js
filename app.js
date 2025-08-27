console.log("بسم اله الرحمن الرحيم");
const basmala = ["الرحيم", "الرحمن", "الله", "بسم"];
import express from "express";
import employeesRoute from "./routes/employees.js";
import authorRoutes from "./routes/authors.js";
import booksRoutes from "./routes/books.js";
import authRoute from "./routes/auth.js";
import usersRoute from "./routes/users.js";

import logger from "./middlewares/logger.js";
import statusCodeHandler from "./middlewares/statusCodeHandler.js";
import notFoundHandler from "./middlewares/notFoundHandler.js";
import { connectDB } from "./config/connectDB.js";

connectDB();
//!http method to creat server
// const http = require("http");

// app.get("/", () => {
//     app.send("welcome to local server");
// });

// const server = http.createServer((req, res) => {
//     if (req.url === "/") {
//         res.write("<h1>hello from local server</h1>");
//         res.end();
//     }
//     if (req.url === "/api/employees") {
//         res.write(JSON.stringify(employees));
//         res.end();
//     }
// });

const app = express();
//!apply routes
app.get("/", (req, res) => {
  res.send("hello from local server");
});

//!apply middlware
app.use(express.json());
// Parse URL-encoded form bodies (for <form method="POST"> submissions)
app.use(express.urlencoded({ extended: true }));

app.use(logger);

//!

app.set("view engine", "ejs");

//!user router
app.use("/api/employees", employeesRoute);
app.use("/api/authors", authorRoutes);
app.use("/api/books", booksRoutes);
app.use("/api/auth", authRoute);
app.use("/api/users", usersRoute);

//!error handler middleware
app.use(notFoundHandler);
app.use(statusCodeHandler);

app.listen(process.env.PORT, () => {
  console.log(`Server IS running on port ${process.env.PORT}`);
});
