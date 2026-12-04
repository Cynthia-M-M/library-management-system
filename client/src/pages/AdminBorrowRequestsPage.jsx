import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';

function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refresh = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRequests() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/admin/borrow-requests', { signal: controller.signal });
        setRequests(res.data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            getErrorMessage(
              err,
              'Failed to load borrow requests. Please ensure you are logged in as a LIBRARIAN.',
            ),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRequests();
    return () => controller.abort();
  }, [reloadToken]);

  const updateStatus = async (id, newStatus) => {
    setActionLoading(id);
    setActionError('');
    try {
      await api.patch(`/borrow-requests/${id}`, { status: newStatus });
      refresh();
    } catch (err) {
      setActionError(getErrorMessage(err, 'Failed to update request status.'));
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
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
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Librarian Operations</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">Borrow Requests</h1>
          <p className="mt-1 text-sm text-slate-500">
            Process patron requests, issue loans, and check in returned books with authoritative server-side fine calculation.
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

      {(error || actionError) && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert">
          {error || actionError}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Patron</th>
                <th className="px-6 py-4">Book Snapshot</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Dates</th>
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
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(req.status)}`}>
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
                        <span className="text-rose-600">${Number(req.fineAmount).toFixed(2)}</span>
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
                            type="button"
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}
                        {req.status === 'APPROVED' && (
                          <button
                            onClick={() => updateStatus(req.id, 'BORROWED')}
                            disabled={actionLoading === req.id}
                            type="button"
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50"
                          >
                            Issue
                          </button>
                        )}
                        {req.status === 'BORROWED' && (
                          <button
                            onClick={() => updateStatus(req.id, 'RETURNED')}
                            disabled={actionLoading === req.id}
                            type="button"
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
  );
}

export default AdminBorrowRequestsPage;
