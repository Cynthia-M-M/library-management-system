import { Link } from 'react-router-dom';

function BookCard({ book }) {
  const genreName = book.genre?.name ?? 'Uncategorized';
  const availableCopies = Number(book.availableCopies ?? 0);

  return (
    <Link
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-800/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-700/20"
      to={`/books/${book.id}`}
    >
      <div
        aria-label={`Cover placeholder for ${book.title}`}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-700"
        role="img"
      >
        <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full border border-white/15" />
        <div className="absolute -bottom-24 -left-8 h-48 w-48 rounded-full border border-white/15" />
        <div className="relative flex h-28 w-20 items-center justify-center rounded-r-md border-l-4 border-amber-200/80 bg-white/10 shadow-2xl backdrop-blur-sm">
          <span className="font-serif text-5xl font-semibold text-amber-50/90">
            {book.title?.trim().charAt(0).toUpperCase() || 'B'}
          </span>
        </div>
        <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
          Open Shelf
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <span className="mb-3 w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          {genreName}
        </span>
        <h2 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 transition group-hover:text-emerald-800">
          {book.title}
        </h2>
        <p className="mt-1 text-sm text-slate-500">by {book.author}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6 text-xs">
          <span className="font-medium text-slate-500">
            {availableCopies > 0
              ? `${availableCopies} ${availableCopies === 1 ? 'copy' : 'copies'} available`
              : 'Currently unavailable'}
          </span>
          <span className="font-semibold text-emerald-800">View details <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </Link>
  );
}

export default BookCard;
