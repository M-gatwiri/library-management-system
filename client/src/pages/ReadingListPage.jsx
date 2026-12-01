import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { apiFetch, hasUsableAuthToken, readAuthToken, removeAuthToken } from '../services/api.js';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  async function submitBorrowRequest() {
    if (!hasUsableAuthToken()) {
      navigate('/login', { state: { from: `${location.pathname}${location.search}${location.hash}` } });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch('/borrow-requests', {
        method: 'POST',
        body: { bookIds: readingList.map((book) => book.id) },
        token: readAuthToken(),
      });
      clearList();
      setFeedback({ type: 'success', text: 'Your borrow request was submitted. Your reading list has been cleared.' });
    } catch (error) {
      if (error.status === 401) {
        removeAuthToken();
        navigate('/login', { state: { from: `${location.pathname}${location.search}${location.hash}`, notice: 'Please sign in again to submit your borrow request.' } });
      }
      setFeedback({ type: 'error', text: error.message || 'The borrow request could not be submitted. Your list is unchanged.' });
    } finally { setSubmitting(false); }
  }

  return <div className="site-shell"><Navbar /><main className="reading-page"><div className="section-top"><div><p className="eyebrow">YOUR SAVED BOOKS</p><h1>Reading list<span className="brand-period">.</span></h1></div>{readingList.length > 0 && <div className="reading-actions"><button className="button button-dark borrow-submit" type="button" onClick={submitBorrowRequest} disabled={submitting}>{submitting ? 'Submitting…' : 'Request these books'}</button><button className="text-button" type="button" onClick={clearList}>Clear list</button></div>}</div>
    {feedback && <p className={feedback.type === 'success' ? 'form-success reading-feedback' : 'form-error reading-feedback'} role="status">{feedback.text}</p>}
    {!readingList.length ? <section className="catalog-state"><span className="state-icon">S</span><h2>Your list is ready for a first book</h2><p>Save a title from the catalog and it will stay here, even after you leave.</p><Link className="button button-dark" to="/">Explore the catalog</Link></section> : <ul className="reading-items">{readingList.map((book, index) => <li className="reading-item" key={book.id}><Link className="reading-cover" style={{ '--cover': ['#e7e8d8', '#f1e2d4', '#dce8e4', '#e9e0ed'][index % 4] }} to={`/books/${book.id}`}><span className="cover-mark">S</span><span className="cover-title">{book.title}</span></Link><div className="reading-item-info"><span className="genre-tag">{book.genre?.name || 'Uncategorized'}</span><h2><Link to={`/books/${book.id}`}>{book.title}</Link></h2><p>by {book.author}</p>{book.isbn && <small>ISBN {book.isbn}</small>}</div><button className="text-button remove-button" type="button" onClick={() => removeBook(book.id)} aria-label={`Remove ${book.title} from reading list`}>Remove</button></li>)}</ul>}
  </main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
