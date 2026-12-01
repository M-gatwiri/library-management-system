import React from 'react';
import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'readingList';
const ReadingListContext = createContext(null);

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (!action.book || action.book.id == null || state.some((book) => String(book.id) === String(action.book.id))) return state;
      return [...state, action.book];
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.bookId));
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function restoreReadingList() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    const seen = new Set();
    return saved.filter((book) => {
      if (!book || typeof book !== 'object' || book.id == null || seen.has(String(book.id))) return false;
      seen.add(String(book.id));
      return true;
    });
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, undefined, restoreReadingList);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList)); } catch { /* Storage can be unavailable or full. */ }
  }, [readingList]);

  const value = {
    readingList,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
    removeBook: (bookId) => dispatch({ type: 'REMOVE_BOOK', bookId }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  };

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used inside a ReadingListProvider.');
  return context;
}
