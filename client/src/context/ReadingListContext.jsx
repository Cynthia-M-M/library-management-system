import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import ReadingListContext from './ReadingListContextValue.js';
import { useAuth } from './useAuth.js';

const STORAGE_KEY = 'readingList';

function uniqueBooks(books) {
  const booksById = new Map();
  books.forEach((book) => booksById.set(String(book.id), book));
  return [...booksById.values()];
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (!action.payload || action.payload.id === undefined || action.payload.id === null) {
        return state;
      }
      return state.some((book) => String(book.id) === String(action.payload.id))
        ? state
        : [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.payload));
    case 'CLEAR_LIST':
      return [];
    case 'REPLACE_LIST':
      return uniqueBooks(Array.isArray(action.payload) ? action.payload : []);
    default:
      return state;
  }
}

function accountStorageKey(userId) {
  return `${STORAGE_KEY}:${userId}`;
}

function readList(key) {
  try {
    const storedList = localStorage.getItem(key);
    const parsedList = storedList ? JSON.parse(storedList) : [];
    return Array.isArray(parsedList)
      ? parsedList.filter((book) => book && book.id !== undefined && book.id !== null)
      : [];
  } catch {
    return [];
  }
}

function getInitialList(user) {
  if (user?.id !== undefined && user?.id !== null) {
    const storedAccountList = localStorage.getItem(accountStorageKey(user.id));
    if (storedAccountList !== null) {
      return readList(accountStorageKey(user.id));
    }
  }

  return readList(STORAGE_KEY);
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    user,
    getInitialList,
  );

  useEffect(() => {
    if (user?.id !== undefined && user?.id !== null) {
      localStorage.setItem(accountStorageKey(user.id), JSON.stringify(readingList));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    }
  }, [readingList, user]);

  const mergeGuestReadingList = useCallback(
    (userId) => {
      const mergedList = uniqueBooks([
        ...readList(accountStorageKey(userId)),
        ...readList(STORAGE_KEY),
        ...readingList,
      ]);
      localStorage.setItem(accountStorageKey(userId), JSON.stringify(mergedList));
      dispatch({ type: 'REPLACE_LIST', payload: mergedList });
    },
    [readingList],
  );

  const restoreGuestReadingList = useCallback(() => {
    dispatch({ type: 'REPLACE_LIST', payload: readList(STORAGE_KEY) });
  }, []);

  const value = useMemo(
    () => ({ readingList, dispatch, mergeGuestReadingList, restoreGuestReadingList }),
    [mergeGuestReadingList, readingList, restoreGuestReadingList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}
