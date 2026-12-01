import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

function NotFound() {
  return (
    <main className="message-page">
      <p className="eyebrow">404 · Page not found</p>
      <h1>This page isn’t on our shelves.</h1>
      <Link className="button button-dark" to="/">Back to the catalog</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
