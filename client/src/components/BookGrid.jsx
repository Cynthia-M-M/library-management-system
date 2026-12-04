import { useBooks } from '../hooks/useBooks.js';
import BookCard from './BookCard.jsx';

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <div className="aspect-[4/3] animate-pulse bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 pt-4" />
      </div>
    </div>
  );
}

function BookGrid({ searchQuery, genreId, sortBy }) {
  const { books, loading, error, isEmpty, retry } = useBooks({
    searchQuery,
    genreId,
    sortBy,
  });

  if (loading) {
    return (
      <div
        aria-label="Loading books"
        aria-live="polite"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {Array.from({ length: 8 }, (_, index) => <SkeletonCard key={index} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
        role="alert"
      >
        <h2 className="text-lg font-semibold text-red-900">We couldn’t load the catalog</h2>
        <p className="mt-2 text-sm text-red-800">{error}</p>
        <p className="mt-2 text-sm text-red-700">
          Check that the library API is running at {import.meta.env.VITE_API_URL}.
        </p>
        <button
          className="mt-4 rounded-xl bg-red-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800"
          onClick={retry}
          type="button"
        >
          Try again
        </button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <span aria-hidden="true" className="text-4xl">📚</span>
        <h2 className="mt-4 text-xl font-semibold text-slate-900">No books found</h2>
        <p className="mt-2 text-sm text-slate-500">
          Try a different title, author, or genre.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export default BookGrid;
