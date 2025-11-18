const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./db");

const authRoutes = require("./authRoutes");
const solicitudRoutes = require("./solicitudRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, message: "API viva" }));

app.use("/auth", authRoutes);
app.use("/solicitudes", solicitudRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
