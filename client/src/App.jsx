import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

function App() {
  return (
    <div className="min-h-screen bg-[#f7f8f5]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-4 sm:px-8 lg:px-10">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 font-serif text-xl font-bold text-amber-200"
          >
            O
          </span>
          <div>
            <p className="font-serif text-lg font-semibold leading-tight text-slate-900">
              Open Shelf
            </p>
            <p className="text-xs text-slate-500">Your neighborhood library</p>
          </div>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route
          path="*"
          element={
            <main className="mx-auto max-w-3xl px-5 py-20 text-center">
              <h1 className="text-3xl font-semibold text-slate-900">Page not found</h1>
              <p className="mt-3 text-slate-600">The page you’re looking for doesn’t exist.</p>
              <Link
                className="mt-7 inline-flex rounded-xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                to="/"
              >
                Back to Catalog
              </Link>
            </main>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
