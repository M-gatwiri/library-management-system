import React from 'react';
import { Link } from 'react-router-dom';

const colors = ['#e7e8d8', '#f1e2d4', '#dce8e4', '#e9e0ed', '#eee8d8'];

export default function BookCard({ book, index = 0 }) {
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
      </div>
    </article>
  );
}
