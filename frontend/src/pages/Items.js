import React, { useEffect, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import styles from './Items.module.css'; // ← we'll use CSS module

function Items() {
  const { items, meta, loading, error, fetchItems } = useData();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchItems({
      page,
      limit: 20,
      q: search.trim(),
    });
  }, [page, search, fetchItems]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handlePrevious = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (meta?.hasNext) setPage(page + 1);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Marketplace Items</h1>
      </header>

      <form className={styles.searchForm} onSubmit={handleSearch}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items (laptop, chair, phone...)"
          aria-label="Search items"
          className={styles.searchInput}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className={styles.searchButton}
          aria-label="Submit search"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      {loading && !items.length && <SkeletonList />}

      {!loading && !error && items.length === 0 && (
        <div className={styles.emptyState}>
          <p>No items found matching "{search || 'your search'}".</p>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
              className={styles.clearButton}
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {items.length > 0 && (
        <>
          <ul className={styles.itemList} aria-live="polite">
            {items.map((item) => (
              <li key={item.id} className={styles.itemCard}>
                <Link to={`/items/${item.id}`} className={styles.itemLink}>
                  <div className={styles.itemName}>{item.name}</div>
                  <div className={styles.itemMeta}>
                    <span className={styles.category}>{item.category}</span>
                    <span className={styles.price}>
                      ₦{item.price.toLocaleString()}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {meta && (
            <nav className={styles.pagination} aria-label="Pagination">
              <button
                onClick={handlePrevious}
                disabled={page === 1 || loading}
                className={styles.pageButton}
                aria-label="Previous page"
              >
                ← Previous
              </button>

              <div className={styles.pageInfo}>
                Page <strong>{meta.currentPage}</strong> of{' '}
                <strong>{meta.totalPages}</strong> • {meta.totalItems} items
              </div>

              <button
                onClick={handleNext}
                disabled={!meta.hasNext || loading}
                className={styles.pageButton}
                aria-label="Next page"
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

// Simple skeleton loader
function SkeletonList() {
  return (
    <ul className={styles.itemList}>
      {[...Array(6)].map((_, i) => (
        <li key={i} className={`${styles.itemCard} ${styles.skeleton}`}>
          <div className={styles.skeletonName} />
          <div className={styles.skeletonMeta} />
        </li>
      ))}
    </ul>
  );
}

export default Items;