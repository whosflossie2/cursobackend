import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // rol: 2 = cliente. register() ya hace login automáticamente después.
      await register({ ...form, rol: 2 });
      navigate(next);
    } catch (err) {
      setError(err?.response?.data?.message || 'No pudimos crear tu cuenta. Probá con otro email.');
    } finally {
      setLoading(false);
    }
  };

  const loginUrl = next !== '/' ? `/login?next=${encodeURIComponent(next)}` : '/login';

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-8 text-center">Crear cuenta</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wide text-muted">Nombre</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>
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
            minLength={4}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full bg-surface border hairline px-3 py-2 mt-1 text-sm"
          />
        </div>

        {error && <p className="text-xs text-accent">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-primary text-bg text-xs uppercase tracking-widest py-4 hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="text-center text-xs text-muted mt-6">
        ¿Ya tenés cuenta?{' '}
        <Link to={loginUrl} className="link-underline text-ink">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}