// backend-fletes/gen_hash.js
const bcrypt = require("bcryptjs");

async function run() {
  const plain = "123456"; // NUEVA contrasena que quieres usar
  const hash = await bcrypt.hash(plain, 10);
  console.log("Nuevo hash:", hash);
}

run();
