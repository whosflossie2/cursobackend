export default function Footer() {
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
            <li>Contacto</li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs uppercase tracking-widest text-muted mb-4">Unite al club</h4>
          <p className="text-sm text-muted mb-3">Enterate antes que nadie de nuevos ingresos y promociones.</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              required
              placeholder="Tu email"
              className="flex-1 bg-surface border hairline px-3 py-2 text-sm"
            />
            <button className="bg-primary text-bg text-xs uppercase tracking-wide px-4">
              Sumarme
            </button>
          </form>
        </div>
      </div>
      <div className="border-t hairline py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} TERRA. Proyecto académico.
      </div>
    </footer>
  );
}
