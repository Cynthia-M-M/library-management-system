import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const minimumDate = getLocalDate();

function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpaces() {
      setLoadingSpaces(true);
      setError('');

      try {
        const response = await api.get('/bookings/spaces', { signal: controller.signal });
        if (!Array.isArray(response.data)) {
          throw new Error('The study spaces endpoint returned an unexpected response.');
        }
        setSpaces(response.data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(requestError, 'Unable to load study spaces.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSpaces(false);
        }
      }
    }

    loadSpaces();
    return () => controller.abort();
  }, []);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    if (form.date < getLocalDate()) {
      setError('Please choose today or a future date.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setError('The end time must be later than the start time.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/bookings', {
        ...form,
        spaceId: Number(form.spaceId),
      });
      setMessage(
        `Booking confirmed for ${response.data.space.name} on ${form.date}, ${form.startTime}–${form.endTime}.`,
      );
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (requestError) {
      if (requestError?.response?.status === 401) {
        setError('Your session has expired. Please log in again to book a space.');
      } else {
        setError(getErrorMessage(requestError, 'Unable to submit your booking. Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Find a place to focus</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">Book a study space</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Choose a space and a time that works for your next study session.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Study space
            <select
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10 disabled:cursor-wait disabled:opacity-60"
              disabled={loadingSpaces || spaces.length === 0}
              name="spaceId"
              onChange={handleChange}
              required
              value={form.spaceId}
            >
              <option value="">
                {loadingSpaces ? 'Loading study spaces…' : 'Select a study space'}
              </option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} — {space.description} · {space.capacity}{' '}
                  {space.capacity === 1 ? 'person' : 'people'}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Date
            <input
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              min={minimumDate}
              name="date"
              onChange={handleChange}
              required
              type="date"
              value={form.date}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Start time
              <input
                className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
                name="startTime"
                onChange={handleChange}
                required
                type="time"
                value={form.startTime}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              End time
              <input
                className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
                name="endTime"
                onChange={handleChange}
                required
                type="time"
                value={form.endTime}
              />
            </label>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
              {message}
            </p>
          )}

          <button
            className="w-full rounded-xl bg-emerald-900 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
            disabled={loadingSpaces || submitting || spaces.length === 0}
            type="submit"
          >
            {submitting ? 'Submitting booking…' : 'Request booking'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default SpaceBookingPage;
