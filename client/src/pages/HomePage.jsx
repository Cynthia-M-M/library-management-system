import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api.js';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      setGenresError('');

      try {
        const response = await api.get('/genres', { signal: controller.signal });

        if (!Array.isArray(response.data)) {
          throw new Error('The genres endpoint returned an unexpected response.');
        }

        setGenres(response.data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setGenresError(getErrorMessage(requestError, 'Unable to load genres.'));
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-10">
      <section className="relative mb-10 overflow-hidden rounded-[2rem] bg-emerald-950 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-6 -top-20 h-56 w-56 rounded-full border border-white/10" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">
            Find your next favorite
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            A world of stories, waiting for you.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-100/80">
            Explore the collection, discover a new genre, or search for a book you already love.
          </p>
        </div>
      </section>

      <section aria-labelledby="catalog-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">
              The collection
            </p>
            <h2 id="catalog-heading" className="mt-2 text-2xl font-semibold text-slate-900">
              Browse the catalog
            </h2>
          </div>
          <p className="text-sm text-slate-500">Search titles and authors across the library</p>
        </div>

        <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[minmax(0,1fr)_220px_190px]">
          <SearchBar onSearch={setSearchQuery} />
          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Genre
            <select
              className="h-14 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium normal-case tracking-normal text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10 disabled:cursor-wait disabled:opacity-60"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
              disabled={Boolean(genresError)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Sort by
            <select
              className="h-14 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium normal-case tracking-normal text-slate-800 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </label>
        </div>

        {genresError && (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
            Genre filters are unavailable: {genresError}
          </p>
        )}

        <BookGrid searchQuery={searchQuery} genreId={genreId} sortBy={sortBy} />
      </section>
    </div>
  );
}

export default HomePage;
