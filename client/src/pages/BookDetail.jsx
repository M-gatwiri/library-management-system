import React from 'react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, addBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [listMessage, setListMessage] = useState('');
  const isAdded = readingList.some((item) => String(item.id) === String(book?.id));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    apiFetch(`/books/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setBook)
      .catch((requestError) => { if (requestError.name !== 'AbortError') setError(requestError.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="site-shell detail-shell">
      <Navbar />
      <main className="detail-main">
        {loading ? <section className="catalog-state"><span className="spinner" /><p>Finding this book…</p></section> : error ? <section className="catalog-state state-error" role="alert"><span className="state-icon">!</span><h1>We couldn’t find that book</h1><p>{error}</p><Link className="button button-dark" to="/">Back to the catalog</Link></section> : book ? <><Link className="back-link" to="/">← All books</Link><article className="detail-card"><div className="detail-cover"><span className="cover-mark">S</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span><span className="cover-line" /></div><div className="detail-info"><p className="eyebrow">FROM THE COLLECTION</p><span className="genre-tag">{book.genre?.name || 'Uncategorized'}</span><h1>{book.title}</h1><p className="detail-byline">by {book.author}</p>{book.genre?.description && <p className="detail-description">{book.genre.description}</p>}<dl className="detail-facts"><div><dt>ISBN</dt><dd>{book.isbn || 'Not provided'}</dd></div><div><dt>Copies in collection</dt><dd>{Number.isFinite(book.totalCopies) ? book.totalCopies : 'Not provided'}</dd></div>{book.createdAt && <div><dt>Added to catalog</dt><dd>{new Date(book.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</dd></div>}</dl><button className="button button-dark" type="button" disabled={isAdded} onClick={() => { addBook(book); setListMessage(isAdded ? 'This book is already on your reading list.' : 'Added to your reading list.'); }}>{isAdded ? 'Already on your reading list' : 'Add to reading list'}</button>{listMessage && <p className="form-success" role="status">{listMessage}</p>}</div></article></> : null}
      </main>
      <footer className="site-footer"><Link className="brand brand-small" to="/"><span className="brand-icon">S</span><span>stacks<span className="brand-period">.</span></span></Link><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer>
    </div>
  );
}
