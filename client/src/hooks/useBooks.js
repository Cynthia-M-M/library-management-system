import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../api.js';

export function useBooks({ searchQuery = '', genreId = '', sortBy = 'title' } = {}) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/books', {
          params: {
            search: searchQuery || undefined,
            genreId: genreId || undefined,
            sortBy,
            page: 1,
            limit: 100,
          },
          signal: controller.signal,
        });
        const result = response.data;
        const fetchedBooks = Array.isArray(result) ? result : result?.data;

        if (!Array.isArray(fetchedBooks)) {
          throw new Error('The books endpoint returned an unexpected response.');
        }

        setBooks(fetchedBooks);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(requestError, 'Unable to load books. Please try again.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, reloadToken, searchQuery, sortBy]);

  const sortedBooks = useMemo(
    () =>
      [...books].sort((first, second) =>
        String(first[sortBy] ?? '').localeCompare(String(second[sortBy] ?? ''), undefined, {
          sensitivity: 'base',
        }),
      ),
    [books, sortBy],
  );

  const isEmpty = !loading && !error && sortedBooks.length === 0;

  return {
    books: sortedBooks,
    loading,
    error,
    isEmpty,
    retry,
  };
}
