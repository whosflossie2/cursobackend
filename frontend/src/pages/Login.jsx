import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/';
  const sesionExpirada = searchParams.get('sesion') === 'expirada';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(sesionExpirada ? 'Tu sesión expiró. Iniciá sesión de nuevo.' : null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(form.email, form.password);
      navigate(next);
    } catch (err) {
      setError(err?.response?.data?.message || 'Email o contraseña incorrectos.');
    } finally {
      setLoading(false);
    }
  };

  const registerUrl = next !== '/' ? `/register?next=${encodeURIComponent(next)}` : '/register';

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-8 text-center">Iniciar sesión</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Contraseña</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
          <Link to="/recuperar-password" className="text-xs text-muted link-underline mt-1 inline-block">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {error && <p className="text-xs text-accent">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="text-center text-xs text-muted mt-6">
        ¿No tenés cuenta?{' '}
        <Link to={registerUrl} className="link-underline text-ink">
          Creá una
        </Link>
      </p>
    </div>
  );
}