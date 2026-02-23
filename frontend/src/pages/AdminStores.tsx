import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

interface StoreItem {
  id: number;
  name: string;
  email: string;
  address: string;
  overallRating: number | null;
  totalRatings: number;
}

const AdminStores = () => {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: '', order: 'ASC' as 'ASC' | 'DESC' });
  const [loading, setLoading] = useState(true);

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

  const renderStars = (rating: number | null) => {
    if (rating === null) return <span style={{ color: '#94a3b8' }}>No ratings</span>;
    return (
      <div className="rating-display">
        <span className="rating-value">{rating}</span>
        <span style={{ color: '#f59e0b' }}>{'★'.repeat(Math.round(rating))}</span>
      </div>
    );
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Stores</h1>
        <p>All registered stores on the platform</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Store List</h2>
          <div className="filters">
            <input
              placeholder="Filter by name..."
              value={filters.name}
              onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              placeholder="Filter by address..."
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
                    Name <span className="sort-icon">{sortIcon('name')}</span>
                  </th>
                  <th onClick={() => toggleSort('email')}>
                    Email <span className="sort-icon">{sortIcon('email')}</span>
                  </th>
                  <th onClick={() => toggleSort('address')}>
                    Address <span className="sort-icon">{sortIcon('address')}</span>
                  </th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.email}</td>
                    <td>{store.address}</td>
                    <td>{renderStars(store.overallRating)}</td>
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

export default AdminStores;
