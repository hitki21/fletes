// backend-fletes/src/solicitudController.js
const solicitudService = require("./solicitudService");

async function listarSolicitudes(req, res) {
  try {
    const lista = await solicitudService.obtenerSolicitudes();
    return res.json({ data: lista });
  } catch (err) {
    console.error("Error interno al listar solicitudes:", err);
    return res
      .status(500)
      .json({ error: "Error interno al listar las solicitudes" });
  }
}

async function crearSolicitud(req, res) {
  try {
    const { origen, destino, descripcion, fecha } = req.body;

    if (!origen || !destino) {
      return res
        .status(400)
        .json({ error: "Origen y destino son requeridos" });
    }

    // si algun dia usas middleware de auth, aqui podras tomar req.user.id
    const usuario_id = 1; // por ahora fijo al usuario 1 (Carlos Cliente)

    const fecha_servicio =
      fecha || new Date().toISOString().slice(0, 10); // yyyy-mm-dd

    const nueva = await solicitudService.crearSolicitud({
      usuario_id,
      origen,
      destino,
      descripcion: descripcion || "",
      fecha_servicio,
    });

    return res.status(201).json({ data: nueva });
  } catch (err) {
    console.error("Error interno al crear la solicitud:", err);
    return res
      .status(500)
      .json({ error: "Error interno al crear la solicitud" });
  }
}

module.exports = {
  listarSolicitudes,
  crearSolicitud,
};
