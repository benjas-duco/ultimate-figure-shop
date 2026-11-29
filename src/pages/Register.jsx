import { useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { loginDestination, useAuth } from '../auth/useAuth.js';
import FormField from '../components/FormField.jsx';
import useForm from '../hooks/useForm.js';
import { validateTerms } from '../utils/validators.js';

const initialValues = {
  nickname: '',
  email: '',
  password: '',
  confirmarPassword: '',
  terminos: false,
};

function validate(values) {
  const errors = {};
  const email = values.email.trim();
  if (values.nickname.trim().length > 30) errors.nickname = 'El nombre visible puede tener hasta 30 caracteres.';
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+$/.test(email)) errors.email = 'Ingresa un correo electrónico válido.';
  if (values.password.length < 8 || values.password.length > 72 || !values.password.trim()) {
    errors.password = 'La contraseña debe tener entre 8 y 72 caracteres.';
  }
  if (!values.confirmarPassword || values.confirmarPassword !== values.password) {
    errors.confirmarPassword = 'Confirma la contraseña con el mismo valor.';
  }
  const termsError = validateTerms(values.terminos);
  if (termsError) errors.terminos = termsError;
  return errors;
}

export default function Register() {
  const { register, signedIn } = useAuth();
  const { state } = useLocation();
  const destination = loginDestination(state?.from);
  const { field, handleSubmit, handleCheckboxChange } = useForm(initialValues, validate);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);

  async function submit({ email, password, nickname }) {
    if (pending.current) return;
    pending.current = true;
    setSubmitting(true);
    setError('');
    try {
      await register({
        email: email.trim(),
        password,
        nickname: nickname.trim() || undefined,
      });
    } catch (failure) {
      setError(failure.message || 'No se pudo crear la cuenta.');
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  if (signedIn) return <Navigate to={destination} replace />;

  return (
    <main>
      <section id="registro" className="container py-4">
        <h1 className="text-center mb-4">Crear cuenta</h1>
        <div className="d-flex justify-content-center">
          <div className="card p-4 shadow-sm" style={{ width: '100%', maxWidth: 540 }}>
            <form onSubmit={handleSubmit(submit, () => setError('Revisa los campos del formulario.'))} noValidate>
              <fieldset disabled={submitting}>
                <FormField {...field('nickname')} label="Nombre visible (opcional)" />
                <FormField {...field('email')} label="Correo electrónico" type="email" />
                <FormField {...field('password')} label="Contraseña (8 a 72 caracteres)" type="password" />
                <FormField {...field('confirmarPassword')} label="Confirmar contraseña" type="password" />
                <FormField
                  {...field('terminos')}
                  label="Acepto los términos y condiciones"
                  type="checkbox"
                  onChange={handleCheckboxChange}
                />
                {error && <p className="alert alert-danger py-2" role="alert">{error}</p>}
                <div className="d-grid mt-3">
                  <button type="submit" className="btn btn-dark">
                    {submitting ? 'Creando cuenta…' : 'Registrarse'}
                  </button>
                </div>
              </fieldset>
              <p className="text-center mt-3 mb-0">
                ¿Ya tienes cuenta? <Link to="/login" state={{ from: destination }}>Inicia sesión aquí</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
