import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api.js';
import { useAuth } from '../context/useAuth.js';
import { useReadingList } from '../context/useReadingList.js';

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [requestingId, setRequestingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function handleBorrowRequest(book) {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    setRequestingId(book.id);
    setFeedback({ type: '', text: '' });

    try {
      await api.post('/borrow-requests', { bookId: Number(book.id) });
      setFeedback({
        type: 'success',
        text: `Borrow request submitted for "${book.title}". A librarian will review it shortly.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: getErrorMessage(err, `Unable to request "${book.title}".`),
      });
    } finally {
      setRequestingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Saved for later</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">Your reading list</h1>
          <p className="mt-2 text-sm text-slate-600">
            {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved
          </p>
        </div>
        {readingList.length > 0 && (
          <button
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-300 hover:text-red-700"
            onClick={() => dispatch({ type: 'CLEAR_LIST' })}
            type="button"
          >
            Clear list
          </button>
        )}
      </div>

      {feedback.text && (
        <p
          className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.text}
        </p>
      )}

      {readingList.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="text-xl font-semibold text-slate-900">Your list is empty</h2>
          <p className="mt-2 text-sm text-slate-500">Browse the catalog and save books you’d like to read.</p>
          <Link
            className="mt-6 inline-flex rounded-xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            to="/"
          >
            Browse the catalog
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {readingList.map((book) => (
              <li
                className="flex flex-wrap items-center justify-between gap-4 p-5"
                key={book.id}
              >
                <div className="min-w-0">
                  <Link
                    className="font-semibold text-slate-900 hover:text-emerald-800"
                    to={`/books/${book.id}`}
                  >
                    {book.title}
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">by {book.author}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className="rounded-lg bg-emerald-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                    disabled={requestingId === book.id}
                    onClick={() => handleBorrowRequest(book)}
                    type="button"
                  >
                    {requestingId === book.id ? 'Requesting…' : 'Request borrow'}
                  </button>
                  <button
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-950 p-6 text-white">
            <div>
              <h2 className="font-semibold">Ready to plan your next visit?</h2>
              <p className="mt-1 text-sm text-emerald-100/80">Choose a time and reserve a study space.</p>
            </div>
            <Link
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50"
              to="/booking"
            >
              Book a space
            </Link>
          </div>
        </>
      )}
    </main>
  );
}

export default ReadingListPage;
