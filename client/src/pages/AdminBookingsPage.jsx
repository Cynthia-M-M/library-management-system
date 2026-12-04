import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';

function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const refresh = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBookings() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/admin/bookings', { signal: controller.signal });
        setBookings(res.data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            getErrorMessage(
              err,
              'Failed to load bookings. Please ensure you are logged in as a LIBRARIAN.',
            ),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBookings();
    return () => controller.abort();
  }, [reloadToken]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Librarian Operations</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">Study Space Schedule</h1>
          <p className="mt-1 text-sm text-slate-500">
            Master overview of all reserved library spaces and confirmed reservation blocks.
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          type="button"
          className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition disabled:opacity-60"
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Space</th>
                <th className="px-6 py-4">Patron</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Time Window</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Booked At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    {loading ? 'Loading bookings…' : 'No bookings found.'}
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                      #{booking.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">
                        {booking.space?.name || `Space #${booking.spaceId}`}
                      </div>
                      {booking.space?.capacity && (
                        <div className="text-xs text-slate-500">
                          Capacity: {booking.space.capacity} {booking.space.capacity === 1 ? 'seat' : 'seats'}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {booking.user?.email || `User #${booking.userId}`}
                    </td>
                    <td className="px-6 py-4 text-slate-800">
                      {new Date(booking.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                      {booking.startTime} – {booking.endTime}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          booking.status === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(booking.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminBookingsPage;
