import Authers, { validateauthor } from "../models/Authers.js";

export const getAuthors = async (req, res) => {
  try {
    const authers = await Authers.find();
    res.status(200).json(authers);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

export const getAuthorById = async (req, res) => {
  try {
    const author = await Authers.findById(req.params.id);
    if (author) res.status(200).json(author);
    else res.status(404).json({ message: "author not found" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};

export const deleteAuthor = async (req, res) => {
  try {
    const author = await Authers.findById(req.params.id);
    if (!author) return res.status(404).json({ message: "author not found" });
    await Authers.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "author deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};
export const createAuthor = async (req, res) => {
  console.log("📷 Uploaded File:", req.file);

  try {
    const authorData = {
      name: req.body.name,
      email: req.body.email,
      address: req.body.address,
      image: req.file ? req.file.path : null, // URL من Cloudinary
    };

    const { error } = validateauthor(authorData);
    if (error)
      return res.status(400).json({ message: error.details[0].message });

    const existing = await Authers.findOne({ email: authorData.email });
    if (existing)
      return res.status(400).json({ message: "this email is already exist" });

    const newAuthor = new Authers(authorData);

    await newAuthor.save();
    res.status(201).json({ newAuthor, message: "Created Successfully" });
  } catch (error) {
    console.error("❌ Error creating author:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

export const updateAuthor = async (req, res) => {
  // allow updating image via uploaded file
  const authorData = {
    name: req.body.name,
    email: req.body.email,
    address: req.body.address,
    image: req.file ? req.file.path || req.file.filename : req.body.image,
  };

  const { error } = validateauthor(authorData);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const author = await Authers.findByIdAndUpdate(
      req.params.id,
      { $set: authorData },
      { new: true }
    );
    res
      .status(200)
      .json({ message: "author updated successfully", updatedauthor: author });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error", error });
  }
};
