import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

function Items() {
  const { items, meta, loading, error, fetchItems } = useData();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Fetch data when page or search term changes
  useEffect(() => {
    fetchItems({
      page,
      limit: 20,
      q: search,
    });
  }, [page, search, fetchItems]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1); // reset to first page when searching
  };

  const handlePrevious = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (meta?.hasNext) setPage(page + 1);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h1>Items</h1>

      {/* Search */}
      <form
        onSubmit={handleSearchSubmit}
        style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name (e.g. laptop, chair)..."
          style={{
            flex: 1,
            padding: '10px',
            fontSize: '16px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            backgroundColor: '#0066cc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Search
        </button>
      </form>

      {/* Loading / Error / Empty states */}
      {loading && <p>Loading items...</p>}
      {error && <p style={{ color: 'crimson' }}>Error: {error}</p>}
      {!loading && !error && items.length === 0 && <p>No items found.</p>}

      {/* List */}
      {!loading && items.length > 0 && (
        <>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
              <li
                key={item.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #eee',
                }}
              >
                <Link
                  to={`/items/${item.id}`}
                  style={{ textDecoration: 'none', color: '#0066cc', fontSize: '18px' }}
                >
                  {item.name}
                </Link>
                <div style={{ color: '#555', fontSize: '14px', marginTop: '4px' }}>
                  {item.category} • ₦{item.price.toLocaleString()}
                </div>
              </li>
            ))}
          </ul>

          {/* Pagination controls */}
          {meta && (
            <div
              style={{
                marginTop: '32px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <button
                onClick={handlePrevious}
                disabled={page === 1 || loading}
                style={{
                  padding: '10px 20px',
                  minWidth: '100px',
                  opacity: page === 1 || loading ? 0.5 : 1,
                  cursor: page === 1 || loading ? 'not-allowed' : 'pointer',
                }}
              >
                ← Previous
              </button>

              <div style={{ textAlign: 'center' }}>
                Page <strong>{meta.currentPage}</strong> of{' '}
                <strong>{meta.totalPages}</strong> &nbsp;|&nbsp;{' '}
                {meta.totalItems} items total
              </div>

              <button
                onClick={handleNext}
                disabled={!meta.hasNext || loading}
                style={{
                  padding: '10px 20px',
                  minWidth: '100px',
                  opacity: !meta.hasNext || loading ? 0.5 : 1,
                  cursor: !meta.hasNext || loading ? 'not-allowed' : 'pointer',
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Items;