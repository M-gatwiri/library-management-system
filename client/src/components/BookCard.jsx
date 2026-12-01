import React from 'react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useReadingList } from '../context/ReadingListContext.jsx';

const colors = ['#e7e8d8', '#f1e2d4', '#dce8e4', '#e9e0ed', '#eee8d8'];

export default function BookCard({ book, index = 0 }) {
  const { readingList, addBook } = useReadingList();
  const [message, setMessage] = useState('');
  const isAdded = readingList.some((item) => String(item.id) === String(book.id));

  return (
    <article className="book-card">
      <Link className="book-art" style={{ '--cover': colors[index % colors.length] }} to={`/books/${book.id}`} aria-label={`View ${book.title}`}>
        <span className="cover-mark" aria-hidden="true">S</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
        <span className="cover-line" />
      </Link>
      <div className="book-meta">
        <div className="book-heading">
          <h2><Link to={`/books/${book.id}`}>{book.title}</Link></h2>
          <span className="genre-tag">{book.genre?.name || 'Uncategorized'}</span>
        </div>
        <p className="book-author">by {book.author}</p>
        <div className="book-foot">
          {book.isbn && <span>ISBN {book.isbn}</span>}
          {Number.isFinite(book.totalCopies) && <span>{book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}</span>}
        </div>
        <button className="list-add-button" type="button" disabled={isAdded} onClick={() => { addBook(book); setMessage('Added to your reading list.'); }}>
          {isAdded ? 'On your reading list ✓' : '＋ Add to reading list'}
        </button>
        {message && <span className="sr-only" role="status">{message}</span>}
      </div>
    </article>
  );
}
