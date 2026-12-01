import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';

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
    <ReadingListProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/booking" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ReadingListProvider>
  );
}
