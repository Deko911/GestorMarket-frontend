// src/components/Table.jsx
import React from 'react';
import Loader from './Loader';

const Table = ({
  headers = [],
  items = [],
  renderRow,
  loading = false,
  emptyMessage = 'No se encontraron registros.'
}) => {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={h.style || {}}>
                {h.label || h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={headers.length}>
                <Loader size="sm" message="Cargando información..." />
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={headers.length} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            items.map((item, index) => renderRow(item, index))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
