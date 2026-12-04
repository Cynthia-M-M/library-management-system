'use client';

import React, { useEffect, useState } from 'react';

interface Booking {
  id: number;
  userId: number;
  spaceId: number;
  date: string;
  startTime: string;
  endTime: string;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  space?: { id: number; name: string; capacity: number };
  user?: { id: number; email: string };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${API_URL}/admin/bookings`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch bookings (${res.status})`);
      }

      const data = await res.json();
      setBookings(data);
    } catch (err: any) {
      setError(err.message || 'Error loading bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Admin Study Space Bookings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Master schedule of all confirmed room and study space reservations across the library.
            </p>
          </div>
          <button
            onClick={fetchBookings}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
          >
            {loading ? 'Refreshing…' : 'Refresh Bookings'}
          </button>
        </header>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error} (Ensure you are logged in with a LIBRARIAN account)
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-100/75 text-xs font-semibold uppercase text-slate-600">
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
    </div>
  );
}

