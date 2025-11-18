import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const email = localStorage.getItem("email") || "usuario";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  return (
    <header className="w-full bg-slate-800/60 border-b border-slate-700">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-white font-semibold">Fletes</h1>
        <div className="flex items-center gap-3">
          <span className="text-slate-300 text-sm">{email}</span>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}
