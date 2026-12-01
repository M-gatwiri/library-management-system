import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { apiFetch } from '../services/api.js';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');
  const [genreLoading, setGenreLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch('/genres', { signal: controller.signal })
      .then((result) => {
        if (!Array.isArray(result)) throw new Error('The library returned an unexpected genre list.');
        setGenres(result);
      })
      .catch((error) => { if (error.name !== 'AbortError') setGenreError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setGenreLoading(false); });
    return () => controller.abort();
  }, []);

  return (
    <div className="site-shell">
      <header className="site-header"><Link className="brand" to="/" aria-label="Stacks home"><span className="brand-icon">S</span><span>stacks<span className="brand-period">.</span></span></Link><span className="header-note">YOUR NEIGHBORHOOD LIBRARY</span><a className="header-link" href="#catalog">Explore collection <span aria-hidden="true">↘</span></a></header>
      <main>
        <section className="hero">
          <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-dot" /> A LITTLE SPACE FOR BIG IDEAS</p><h1>Find a book.<br /><em>Find your place.</em></h1><p className="hero-subtitle">Good stories have a way of finding us. Start browsing and see where yours takes you.</p><div className="hero-detail"><span className="detail-rule" /><small>THE LIBRARY CATALOG</small></div></div>
          <div className="hero-art" aria-hidden="true"><div className="sun-disc" /><div className="art-book art-book-one"><span>STORIES<br />STAY WITH US</span></div><div className="art-book art-book-two"><span>OPEN<br />A WORLD</span></div><div className="art-book art-book-three"><span>READ<br />SLOWLY</span></div><div className="art-stem" /><div className="art-leaf leaf-one" /><div className="art-leaf leaf-two" /><div className="art-caption">A good book is<br />a quiet kind of magic.</div></div>
        </section>
        <section className="catalog" id="catalog">
          <div className="section-top"><div><p className="eyebrow">TAKE A LOOK AROUND</p><h2>On the shelves<span className="brand-period">.</span></h2></div><span className="catalog-aside">A collection worth getting lost in.</span></div>
          <div className="catalog-controls"><SearchBar value={search} onSearch={setSearch} /><div className="filter-wrap"><label htmlFor="genre-filter">BROWSE BY</label><select id="genre-filter" value={genreId} onChange={(event) => setGenreId(event.target.value)} disabled={genreLoading}><option value="">{genreLoading ? 'Loading genres…' : 'All genres'}</option>{genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}</select><span aria-hidden="true">⌄</span></div></div>
          {genreError && <p className="genre-error" role="status">Genre filters are unavailable: {genreError}</p>}
          <BookGrid search={search} genreId={genreId} />
        </section>
      </main>
      <footer className="site-footer"><Link className="brand brand-small" to="/"><span className="brand-icon">S</span><span>stacks<span className="brand-period">.</span></span></Link><span>Made for curious minds.</span><span>THE LIBRARY CATALOG · 2026</span></footer>
    </div>
  );
}
