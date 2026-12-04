'use client';

import React, { useEffect, useState } from 'react';

interface BorrowRequest {
  id: number;
  userId: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  status: 'REQUESTED' | 'APPROVED' | 'BORROWED' | 'RETURNED' | 'OVERDUE' | 'CANCELLED';
  requestDate: string;
  dueDate: string | null;
  returnDate: string | null;
  fineAmount: number;
  user?: { id: number; email: string };
}

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${API_URL}/admin/borrow-requests`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch borrow requests (${res.status})`);
      }

      const data = await res.json();
      setRequests(data);
    } catch (err: any) {
      setError(err.message || 'Error loading borrow requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id: number, newStatus: string) => {
    setActionLoading(id);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update status (${res.status})`);
      }

      await fetchRequests();
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'BORROWED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'RETURNED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'OVERDUE':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Admin Borrow Requests
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review patron borrow requests, approve checkouts, and process book returns with auto-calculated fines.
            </p>
          </div>
          <button
            onClick={fetchRequests}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
          >
            {loading ? 'Refreshing…' : 'Refresh Requests'}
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
                  <th className="px-6 py-4">Patron</th>
                  <th className="px-6 py-4">Book Snapshot</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Requested / Due</th>
                  <th className="px-6 py-4">Fine</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      {loading ? 'Loading requests…' : 'No borrow requests found.'}
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                        #{req.id}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {req.user?.email || `User #${req.userId}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{req.bookTitle}</div>
                        <div className="text-xs text-slate-500">by {req.bookAuthor}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                            req.status,
                          )}`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <div>Req: {new Date(req.requestDate).toLocaleDateString()}</div>
                        {req.dueDate && (
                          <div className="text-slate-500">
                            Due: {new Date(req.dueDate).toLocaleDateString()}
                          </div>
                        )}
                        {req.returnDate && (
                          <div className="text-emerald-700">
                            Ret: {new Date(req.returnDate).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-sm font-semibold">
                        {req.fineAmount > 0 ? (
                          <span className="text-rose-600">${req.fineAmount.toFixed(2)}</span>
                        ) : (
                          <span className="text-slate-400">$0.00</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {req.status === 'REQUESTED' && (
                            <button
                              onClick={() => updateStatus(req.id, 'APPROVED')}
                              disabled={actionLoading === req.id}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {req.status === 'APPROVED' && (
                            <button
                              onClick={() => updateStatus(req.id, 'BORROWED')}
                              disabled={actionLoading === req.id}
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50"
                            >
                              Issue
                            </button>
                          )}
                          {req.status === 'BORROWED' && (
                            <button
                              onClick={() => updateStatus(req.id, 'RETURNED')}
                              disabled={actionLoading === req.id}
                              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition disabled:opacity-50"
                            >
                              Mark RETURNED
                            </button>
                          )}
                        </div>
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

