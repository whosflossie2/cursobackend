import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../api/resources';

export default function RecuperarPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authApi.solicitarRecuperacion(email);
      // Mostramos el mismo mensaje exista o no el email: así lo diseñó
      // el backend a propósito, para no filtrar qué emails están registrados.
      setEnviado(true);
    } catch (err) {
      setError('No pudimos procesar la solicitud. Probá de nuevo en un rato.');
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <div className="max-w-sm mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl mb-4">Revisá tu correo</h1>
        <p className="text-sm text-muted">
          Si ese email está registrado, te enviamos un link para restablecer tu contraseña.
          Puede tardar unos minutos — revisá también la carpeta de spam.
        </p>
        <Link to="/login" className="link-underline text-ink text-xs uppercase tracking-wide mt-8 inline-block">
          Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-4 text-center">Recuperar contraseña</h1>
      <p className="text-sm text-muted mb-8 text-center">
        Ingresá tu email y te mandamos un link para elegir una nueva contraseña.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>

        {error && <p className="text-xs text-accent">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Enviando…' : 'Enviar link'}
        </button>
      </form>
      <p className="text-center text-xs text-muted mt-6">
        <Link to="/login" className="link-underline text-ink">
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}