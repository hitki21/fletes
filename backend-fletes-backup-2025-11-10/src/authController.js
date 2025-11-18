// backend-fletes/src/authController.js
const authService = require("./authService");

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email y password son requeridos" });
    }

    const result = await authService.login(email, password);

    if (!result) {
      return res.status(401).json({ error: "Credenciales invalidas" });
    }

    return res.json(result);
  } catch (err) {
    console.error("Error interno en login:", err);
    return res.status(500).json({ error: "Error interno en login" });
  }
}

module.exports = { login };
