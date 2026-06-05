// src/components/SearchBar.jsx
import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Buscar...',
  className = ''
}) => {
  return (
    <div className={`search-bar-wrapper ${className}`}>
      <Search className="search-bar-icon" size={18} />
      <input
        type="text"
        className="form-control search-bar-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
};

export default SearchBar;
