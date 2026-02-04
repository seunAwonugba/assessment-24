import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import styles from './ItemDetail.module.css';

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/items/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Item not found');
        return res.json();
      })
      .then((data) => {
        setItem(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
        // navigate('/') ← maybe better to show error instead of redirect
      });
  }, [id]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.skeletonHeader} />
        <div className={styles.skeletonLine} />
        <div className={styles.skeletonLine} style={{ width: '60%' }} />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className={styles.container}>
        <div className={styles.errorCard}>
          <h2>Item not found</h2>
          <p>{error || 'This item does not exist or has been removed.'}</p>
          <Link to="/items" className={styles.backLink}>
            ← Back to all items
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Link to="/items" className={styles.backLink}>
        ← All Items
      </Link>

      <article className={styles.detailCard}>
        <h1 className={styles.title}>{item.name}</h1>

        <div className={styles.meta}>
          <div>
            <strong>Category:</strong> {item.category}
          </div>
          <div className={styles.price}>
            <strong>Price:</strong> ₦{item.price.toLocaleString()}
          </div>
        </div>

        {/* Add more fields when they exist */}
        {item.description && (
          <section className={styles.description}>
            <h3>Description</h3>
            <p>{item.description}</p>
          </section>
        )}
      </article>
    </div>
  );
}

export default ItemDetail;