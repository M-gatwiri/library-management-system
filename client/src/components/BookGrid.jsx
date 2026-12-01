import React from 'react';
import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api.js';
import BookCard from './BookCard.jsx';

export default function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: '1', limit: '100' });
    if (search.trim()) query.set('search', search.trim());
    if (genreId) query.set('genreId', genreId);
    setLoading(true);
    setError('');
    apiFetch(`/books?${query}`, { signal: controller.signal })
      .then((result) => {
        const list = Array.isArray(result) ? result : result?.data;
        if (!Array.isArray(list)) throw new Error('The library returned an unexpected book list.');
        setBooks(list);
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Could not load books.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [search, genreId]);

  if (loading) return <section className="catalog-state" aria-live="polite"><span className="spinner" /><p>Finding your next read…</p></section>;
  if (error) return <section className="catalog-state state-error" role="alert"><span className="state-icon">!</span><h2>We couldn’t load the catalog</h2><p>{error}</p></section>;
  if (!books.length) return <section className="catalog-state"><span className="state-icon">⌕</span><h2>No books found</h2><p>Try another title or author, or choose a different genre.</p></section>;

  return <section className="book-grid" aria-label="Book catalog">{books.map((book, index) => <BookCard key={book.id} book={book} index={index} />)}</section>;
}
