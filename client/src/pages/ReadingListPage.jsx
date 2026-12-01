import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  return <div className="site-shell"><Navbar /><main className="reading-page"><div className="section-top"><div><p className="eyebrow">YOUR SAVED BOOKS</p><h1>Reading list<span className="brand-period">.</span></h1></div>{readingList.length > 0 && <button className="text-button" type="button" onClick={clearList}>Clear list</button>}</div>
    {!readingList.length ? <section className="catalog-state"><span className="state-icon">S</span><h2>Your list is ready for a first book</h2><p>Save a title from the catalog and it will stay here, even after you leave.</p><Link className="button button-dark" to="/">Explore the catalog</Link></section> : <ul className="reading-items">{readingList.map((book, index) => <li className="reading-item" key={book.id}><Link className="reading-cover" style={{ '--cover': ['#e7e8d8', '#f1e2d4', '#dce8e4', '#e9e0ed'][index % 4] }} to={`/books/${book.id}`}><span className="cover-mark">S</span><span className="cover-title">{book.title}</span></Link><div className="reading-item-info"><span className="genre-tag">{book.genre?.name || 'Uncategorized'}</span><h2><Link to={`/books/${book.id}`}>{book.title}</Link></h2><p>by {book.author}</p>{book.isbn && <small>ISBN {book.isbn}</small>}</div><button className="text-button remove-button" type="button" onClick={() => removeBook(book.id)} aria-label={`Remove ${book.title} from reading list`}>Remove</button></li>)}</ul>}
  </main><footer className="site-footer"><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer></div>;
}
