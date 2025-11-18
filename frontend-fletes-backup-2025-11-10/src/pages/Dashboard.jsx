  import { Link } from "react-router-dom";

  export default function Dashboard() {
    const email = localStorage.getItem("usuarioEmail");
    const rol = localStorage.getItem("usuarioRol");

    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="bg-slate-800 p-6 rounded-xl shadow-xl w-full max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Bienvenido 👋</h1>

          <p className="text-slate-300">
            Has iniciado sesión como{" "}
            <span className="font-semibold text-white">{email}</span>{" "}
            ({rol})
          </p>

          <p className="text-sm text-slate-400">
            Aquí vamos a listar tus solicitudes, ofertas, etc.
          </p>

          {/* Navega al formulario */}
          <Link
            to="/solicitudes/nueva"
            className="inline-block bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Crear solicitud nueva
          </Link>

      <button
    onClick={() => {
      localStorage.removeItem("token");
      localStorage.removeItem("usuarioEmail");
      localStorage.removeItem("usuarioRol");
      window.location.assign("/login"); // mejor que href para navegar “limpio”
    }}
    className="..."
  >
    Cerrar sesión
  </button>
        </div>
      </div>
    );
  }
