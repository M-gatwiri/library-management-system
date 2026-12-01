import React from 'react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { hasUsableAuthToken, removeAuthToken } from '../services/api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { readingList } = useReadingList();
  const [signedIn, setSignedIn] = useState(hasUsableAuthToken);
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => setSignedIn(hasUsableAuthToken());
    window.addEventListener('auth-token-changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('auth-token-changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  function signOut() {
    removeAuthToken();
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Stacks home"><span className="brand-icon">S</span><span>stacks<span className="brand-period">.</span></span></Link>
      <span className="header-note">YOUR NEIGHBORHOOD LIBRARY</span>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/" end>Catalog</NavLink>
        <NavLink to="/reading-list">Reading list <span className="nav-count">{readingList.length}</span></NavLink>
        <NavLink to="/booking">Space booking</NavLink>
        {signedIn ? <button type="button" className="nav-button" onClick={signOut}>Log out</button> : <><NavLink to="/login">Log in</NavLink><NavLink className="nav-register" to="/register">Join</NavLink></>}
      </nav>
    </header>
  );
}
