import React from 'react';
import { useEffect, useRef, useState } from 'react';

export default function SearchBar({ onSearch, value }) {
  const [input, setInput] = useState(value);
  const timer = useRef(null);

  useEffect(() => setInput(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function handleChange(event) {
    const next = event.target.value;
    setInput(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(next.trim()), 400);
  }

  function clearSearch() {
    clearTimeout(timer.current);
    setInput('');
    onSearch('');
  }

  return (
    <div className="search-wrap">
      <label className="sr-only" htmlFor="catalog-search">Search by title or author</label>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input id="catalog-search" type="search" placeholder="Search titles, authors…" value={input} onChange={handleChange} />
      {input && <button className="clear-search" type="button" onClick={clearSearch} aria-label="Clear search">×</button>}
    </div>
  );
}
