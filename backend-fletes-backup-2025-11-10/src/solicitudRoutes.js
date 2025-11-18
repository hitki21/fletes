// backend-fletes/src/solicitudRoutes.js
const express = require("express");
const router = express.Router();
const solicitudController = require("./solicitudController");

// GET /solicitudes
router.get("/", solicitudController.listarSolicitudes);

// POST /solicitudes
router.post("/", solicitudController.crearSolicitud);

module.exports = router;
