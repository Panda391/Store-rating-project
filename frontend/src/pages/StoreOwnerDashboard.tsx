import { useState, useEffect } from 'react';
import api from '../api/axios';

interface RatingUser {
  id: number;
  name: string;
  email: string;
  rating: number;
  ratedAt: string;
}

interface StoreData {
  id: number;
  name: string;
  email: string;
  address: string;
  averageRating: number | null;
  totalRatings: number;
  ratingUsers: RatingUser[];
}

const StoreOwnerDashboard = () => {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/stores/my-store')
      .then((r) => setStore(r.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load store'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><div className="loading">Loading...</div></div>;
  if (error) return <div className="container"><div className="empty-state">{error}</div></div>;
  if (!store) return <div className="container"><div className="empty-state">No store assigned to your account</div></div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1>{store.name}</h1>
        <p>Store Owner Dashboard</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Average Rating</div>
          <div className="stat-value">
            {store.averageRating !== null ? (
              <>
                {store.averageRating} <span style={{ color: '#f59e0b', fontSize: 28 }}>★</span>
              </>
            ) : (
              'N/A'
            )}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Ratings</div>
          <div className="stat-value">{store.totalRatings}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Users Who Rated Your Store</h2>
        </div>
        <div className="table-wrapper">
          {store.ratingUsers.length === 0 ? (
            <div className="empty-state">No ratings yet</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Rating</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {store.ratingUsers.map((ru) => (
                  <tr key={ru.id}>
                    <td>{ru.name}</td>
                    <td>{ru.email}</td>
                    <td>
                      <div className="rating-display">
                        <span className="rating-value">{ru.rating}</span>
                        <span style={{ color: '#f59e0b' }}>{'★'.repeat(ru.rating)}</span>
                      </div>
                    </td>
                    <td>{new Date(ru.ratedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
