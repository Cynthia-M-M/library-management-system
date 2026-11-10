import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api.js';
import { useAuth } from '../context/useAuth.js';
import { useReadingList } from '../context/useReadingList.js';

function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { mergeGuestReadingList } = useReadingList();
  const navigate = useNavigate();

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/auth/register', {
        email: form.email.trim(),
        password: form.password,
      });
      const { accessToken, user } = response.data;

      if (!user?.id) {
        throw new Error('The registration response did not include the user account.');
      }

      login(accessToken, user);
      mergeGuestReadingList(user.id);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-12 sm:py-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Join the library</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Sign up to save your reading list and book a study space.
        </p>

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              autoComplete="email"
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              autoComplete="new-password"
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              minLength={6}
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={form.password}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm password
            <input
              autoComplete="new-password"
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              name="confirmPassword"
              onChange={handleChange}
              required
              type="password"
              value={form.confirmPassword}
            />
          </label>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}

          <button
            className="w-full rounded-xl bg-emerald-900 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link className="font-semibold text-emerald-800 hover:text-emerald-700" to="/login">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default RegisterPage;
