import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api.js';
import { useReadingList } from '../context/useReadingList.js';

function DetailSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(260px,0.8fr)_1.2fr] lg:py-16">
      <div className="aspect-[4/5] animate-pulse rounded-3xl bg-slate-200" />
      <div className="space-y-5 py-2">
        <div className="h-6 w-28 animate-pulse rounded-full bg-slate-200" />
        <div className="h-10 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-5 w-2/5 animate-pulse rounded bg-slate-100" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-16 w-full animate-pulse rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

function BookDetail() {
  const { id } = useParams();
  const { readingList, dispatch } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');
      setBook(null);

      try {
        const response = await api.get(`/books/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        setBook(response.data);
      } catch (requestError) {
        if (!axios.isCancel(requestError)) {
          setError(getErrorMessage(requestError, 'Unable to load this book.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !book) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 shadow-sm">
          <p aria-hidden="true" className="text-4xl">📖</p>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">
            {error ? 'We couldn’t load this book' : 'Book not found'}
          </h1>
          {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
          <Link
            className="mt-7 inline-flex rounded-xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            to="/"
          >
            Back to Catalog
          </Link>
        </div>
      </main>
    );
  }

  const genreName = book.genre?.name ?? 'Uncategorized';
  const reviews = Array.isArray(book.reviews) ? book.reviews : [];
  const isSaved = readingList.some((savedBook) => String(savedBook.id) === String(book.id));

  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 lg:pt-12">
      <Link
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 transition hover:text-emerald-700"
        to="/"
      >
        <span aria-hidden="true">←</span> Back to Catalog
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(280px,0.75fr)_1.25fr] lg:gap-16">
        <div
          aria-label={`Cover placeholder for ${book.title}`}
          className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-700 shadow-xl"
          role="img"
        >
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/15" />
          <div className="absolute -bottom-24 -left-12 h-72 w-72 rounded-full border border-white/15" />
          <div className="relative flex h-64 w-44 items-center justify-center rounded-r-xl border-l-8 border-amber-200/80 bg-white/10 shadow-2xl backdrop-blur-sm">
            <span className="font-serif text-8xl font-semibold text-amber-50/90">
              {book.title?.trim().charAt(0).toUpperCase() || 'B'}
            </span>
          </div>
          <span className="absolute bottom-7 left-7 text-xs font-semibold uppercase tracking-[0.24em] text-white/75">
            Open Shelf
          </span>
        </div>

        <div className="py-2">
          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
            {genreName}
          </span>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            {book.title}
          </h1>
          <p className="mt-3 text-lg text-slate-600">by {book.author}</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Availability</p>
              <p className="mt-1 font-semibold text-slate-900">
                {book.availableCopies ?? 0} of {book.totalCopies ?? 0} copies available
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">ISBN</p>
              <p className="mt-1 font-semibold text-slate-900">{book.isbn ?? 'Not provided'}</p>
            </div>
          </div>

          <button
            aria-pressed={isSaved}
            className="mt-5 rounded-xl border border-emerald-800/20 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20"
            onClick={() =>
              dispatch({
                type: isSaved ? 'REMOVE_BOOK' : 'ADD_BOOK',
                payload: isSaved ? book.id : book,
              })
            }
            type="button"
          >
            {isSaved ? 'Remove from reading list' : 'Add to reading list'}
          </button>

          <section className="mt-9 border-t border-slate-200 pt-7">
            <h2 className="text-lg font-semibold text-slate-900">About this book</h2>
            <p className="mt-3 leading-7 text-slate-600">
              {book.description || 'A description has not been added for this title yet.'}
            </p>
          </section>

          <section className="mt-8 border-t border-slate-200 pt-7">
            <h2 className="text-lg font-semibold text-slate-900">
              Reader reviews <span className="text-sm font-normal text-slate-500">({reviews.length})</span>
            </h2>
            {reviews.length ? (
              <ul className="mt-4 space-y-3">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-semibold text-amber-700">
                      {'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                      <span className="ml-2 text-xs font-medium text-slate-500">
                        {review.rating}/5
                      </span>
                    </p>
                    {review.comment && <p className="mt-2 text-sm leading-6 text-slate-600">{review.comment}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No reviews yet.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default BookDetail;
