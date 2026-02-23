import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

interface StoreItem {
  id: number;
  name: string;
  email: string;
  address: string;
  overallRating: number | null;
  userRating: number | null;
  totalRatings: number;
}

const UserStores = () => {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: '', order: 'ASC' as 'ASC' | 'DESC' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | null>(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.name) params.name = filters.name;
      if (filters.address) params.address = filters.address;
      if (sort.by) {
        params.sortBy = sort.by;
        params.sortOrder = sort.order;
      }
      const { data } = await api.get('/stores', { params });
      setStores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    const t = setTimeout(fetchStores, 300);
    return () => clearTimeout(t);
  }, [fetchStores]);

  const submitRating = async (storeId: number, rating: number) => {
    setSubmitting(storeId);
    try {
      await api.post('/ratings', { storeId, rating });
      toast.success('Rating submitted');
      fetchStores();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(null);
    }
  };

  const toggleSort = (field: string) => {
    setSort((prev) =>
      prev.by === field
        ? { by: field, order: prev.order === 'ASC' ? 'DESC' : 'ASC' }
        : { by: field, order: 'ASC' }
    );
  };

  const sortIcon = (field: string) => {
    if (sort.by !== field) return '↕';
    return sort.order === 'ASC' ? '↑' : '↓';
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Stores</h1>
        <p>Browse and rate stores</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>All Stores</h2>
          <div className="filters">
            <input
              placeholder="Search by name..."
              value={filters.name}
              onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              placeholder="Search by address..."
              value={filters.address}
              onChange={(e) => setFilters((p) => ({ ...p, address: e.target.value }))}
            />
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Loading stores...</div>
          ) : stores.length === 0 ? (
            <div className="empty-state">No stores found</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th onClick={() => toggleSort('name')}>
                    Store Name <span className="sort-icon">{sortIcon('name')}</span>
                  </th>
                  <th onClick={() => toggleSort('address')}>
                    Address <span className="sort-icon">{sortIcon('address')}</span>
                  </th>
                  <th>Overall Rating</th>
                  <th>Your Rating</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.id}>
                    <td><strong>{store.name}</strong></td>
                    <td>{store.address}</td>
                    <td>
                      {store.overallRating !== null ? (
                        <div className="rating-display">
                          <span className="rating-value">{store.overallRating}</span>
                          <span style={{ color: '#f59e0b' }}>★</span>
                          <span style={{ color: '#94a3b8', fontSize: 12 }}>({store.totalRatings})</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>No ratings</span>
                      )}
                    </td>
                    <td>
                      {store.userRating !== null ? (
                        <div className="rating-display">
                          <span className="rating-value">{store.userRating}</span>
                          <span style={{ color: '#f59e0b' }}>★</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td>
                      <StarInput
                        currentRating={store.userRating}
                        disabled={submitting === store.id}
                        onRate={(rating) => submitRating(store.id, rating)}
                      />
                    </td>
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

const StarInput = ({
  currentRating,
  disabled,
  onRate,
}: {
  currentRating: number | null;
  disabled: boolean;
  onRate: (rating: number) => void;
}) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((val) => (
        <button
          key={val}
          className={`star ${val <= (hover || currentRating || 0) ? 'filled' : 'empty'}`}
          onMouseEnter={() => setHover(val)}
          onClick={() => onRate(val)}
          disabled={disabled}
          type="button"
        >
          ★
        </button>
      ))}
    </div>
  );
};

export default UserStores;
