import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api/resources';

export default function RestablecerPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await authApi.restablecerPassword(token, password);
      setOk(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
          'El link no es válido o ya expiró. Pedí uno nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Si alguien entra a esta página sin token en la URL (ej: la tipeó a
  // mano), no tiene sentido mostrar el formulario.
  if (!token) {
    return (
      <div className="max-w-sm mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl mb-4">Link inválido</h1>
        <p className="text-sm text-muted mb-6">
          Este link no incluye la información necesaria para restablecer tu contraseña.
        </p>
        <Link to="/recuperar-password" className="link-underline text-ink text-xs uppercase tracking-wide">
          Pedir un link nuevo
        </Link>
      </div>
    );
  }

  if (ok) {
    return (
      <div className="max-w-sm mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl mb-4">¡Listo!</h1>
        <p className="text-sm text-muted">Tu contraseña se actualizó correctamente. Te llevamos al login…</p>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-8 text-center">Elegí una nueva contraseña</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Nueva contraseña</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Confirmar contraseña</label>
          <input
            type="password"
            required
            minLength={6}
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>

        {error && <p className="text-xs text-accent">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Guardando…' : 'Guardar nueva contraseña'}
        </button>
      </form>
    </div>
  );
}