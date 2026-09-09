import { useState } from "react";
import { newsletterApi } from "../api/resources";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState("idle"); // idle | cargando | ok | error
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEstado("cargando");
    try {
      const data = await newsletterApi.suscribirse(email);
      setMensaje(typeof data === "string" ? data : "¡Te sumaste al club!");
      setEstado("ok");
      setEmail("");
    } catch (err) {
      setMensaje(
        err?.response?.data || "No pudimos sumarte. Probá de nuevo en un rato."
      );
      setEstado("error");
    }
  };

  return (
    <footer className="mt-24 border-t hairline">
      <div className="max-w-7xl mx-auto px-5 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <h3 className="font-display text-2xl mb-3">TERRA</h3>
          <p className="text-sm text-muted max-w-sm">
            Cafés de origen, seleccionados directamente en la finca. Tostado
            en pequeños lotes. Hecho en Uruguay.
          </p>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-muted mb-4">Ayuda</h4>
          <ul className="space-y-2 text-sm">
            <li>Envíos y devoluciones</li>
            <li>Cómo moler tu café</li>
            <li>
              <a href="mailto:florenciafuentesmdz@gmail.com" className="link-underline">
                Contacto
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-muted mb-4">Unite al club</h4>
          <p className="text-sm text-muted mb-3">Enterate antes que nadie de nuevos ingresos y promociones.</p>
          {estado === "ok" ? (
            <p className="text-sm text-primary">{mensaje}</p>
          ) : (
            <form className="flex gap-2" onSubmit={handleSubmit}>
              <input
                type="email"
                required
                placeholder="Tu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-surface border hairline px-3 py-2 text-sm"
              />
              <button
                disabled={estado === "cargando"}
                className="bg-primary text-bg text-xs uppercase tracking-wide px-4 disabled:opacity-50"
              >
                {estado === "cargando" ? "..." : "Sumarme"}
              </button>
            </form>
          )}
          {estado === "error" && (
            <p className="text-xs text-accent mt-2">{mensaje}</p>
          )}
        </div>
      </div>
      <div className="border-t hairline py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} TERRA. Proyecto académico.
      </div>
    </footer>
  );
}