const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

/* ---------- Middlewares ---------- */
app.use(cors());
app.use(express.json());

/* ---------- Routes ---------- */
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

/* ---------- Test route ---------- */
app.get("/", (req, res) => {
  res.send("SplitMint backend running");
});


const groupRoutes = require("./routes/groups");
app.use("/api/groups", groupRoutes);


/* ---------- MongoDB ---------- */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

/* ---------- Server ---------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
