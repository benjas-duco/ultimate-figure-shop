import { useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { loginDestination, useAuth } from '../auth/useAuth.js';
import FormField from '../components/FormField.jsx';
import useForm from '../hooks/useForm.js';

const validate = (v) => {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Ingresa un correo válido.';
  if (!v.password) errors.password = 'Ingresa tu contraseña.';
  return errors;
};

export default function Login() {
  const { signedIn, login } = useAuth();
  const destination = loginDestination(useLocation().state?.from);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const { field, handleSubmit } = useForm({ email: '', password: '' }, validate);

  if (signedIn) return <Navigate to={destination} replace />;

  const onSubmit = handleSubmit(
    async ({ email, password }) => {
      if (pending.current) return;
      pending.current = true;
      setBusy(true);
      setError('');
      try {
        await login({ email: email.trim(), password });
      } catch (problem) {
        setError(problem.status === 401 ? 'El correo o la contraseña son incorrectos.' : problem.message);
      } finally {
        pending.current = false;
        setBusy(false);
      }
    },
    () => setError('Completa los campos obligatorios.'),
  );

  return (
    <main>
      <section id="login">
        <h1 className="center">Iniciar Sesión</h1>
        <br />
        <div className="d-flex justify-content-center">
          <div className="card p-4" style={{ width: 350 }}>
            <form onSubmit={onSubmit} noValidate>
              <FormField
                {...field('email')}
                label="Correo electrónico"
                type="email"
                placeholder="usuario@correo.cl"
                maxLength={200}
              />
              <FormField
                {...field('password')}
                label="Contraseña"
                type="password"
                placeholder="Ingresa tu contraseña"
                maxLength={72}
              />
              {error && <p role="alert" className="text-danger">{error}</p>}

              <div className="d-grid">
                <button type="submit" className="btn btn-dark" disabled={busy}>
                  {busy ? 'Ingresando…' : 'Ingresar'}
                </button>
              </div>

              <p className="text-center mt-3">
                ¿No tienes cuenta? <Link to="/register" state={{ from: destination }}>Regístrate aquí</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
