// src/components/Pagination.jsx
import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const Pagination = ({
  paginationHelper // Object returned by usePagination hook
}) => {
  const {
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
    startIndex,
    endIndex,
    totalItems
  } = paginationHelper;

  if (totalItems === 0) return null;

  // Generate page numbers
  const maxButtons = 5;
  const pages = [];
  
  let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
  let endPage = startPage + maxButtons - 1;

  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="pagination animate-fade">
      <div className="pagination-info">
        Mostrando <span style={{ fontWeight: 600 }}>{startIndex}</span> a <span style={{ fontWeight: 600 }}>{endIndex}</span> de <span style={{ fontWeight: 600 }}>{totalItems}</span> registros
      </div>

      <div className="pagination-buttons">
        <button
          className="pagination-btn"
          onClick={() => goToPage(1)}
          disabled={currentPage === 1}
          title="Primera página"
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          className="pagination-btn"
          onClick={prevPage}
          disabled={currentPage === 1}
          title="Página anterior"
        >
          <ChevronLeft size={16} />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            className={`pagination-btn ${currentPage === p ? 'active' : ''}`}
            onClick={() => goToPage(p)}
          >
            {p}
          </button>
        ))}

        <button
          className="pagination-btn"
          onClick={nextPage}
          disabled={currentPage === totalPages}
          title="Página siguiente"
        >
          <ChevronRight size={16} />
        </button>
        <button
          className="pagination-btn"
          onClick={() => goToPage(totalPages)}
          disabled={currentPage === totalPages}
          title="Última página"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
