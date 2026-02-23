import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

interface UserItem {
  id: number;
  name: string;
  email: string;
  address: string;
  role: string;
}

interface UserDetail extends UserItem {
  storeRating?: number | null;
  storeName?: string | null;
}

const AdminUsers = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ by: '', order: 'ASC' as 'ASC' | 'DESC' });
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;
      if (sort.by) {
        params.sortBy = sort.by;
        params.sortOrder = sort.order;
      }
      const { data } = await api.get('/users', { params });
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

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

  const viewUser = async (id: number) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setSelectedUser(data);
    } catch (err) {
      console.error(err);
    }
  };

  const roleLabel: Record<string, string> = {
    admin: 'Admin',
    user: 'Normal User',
    store_owner: 'Store Owner',
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Users</h1>
        <p>All registered users on the platform</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>User List</h2>
          <div className="filters">
            <input
              placeholder="Name..."
              value={filters.name}
              onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              placeholder="Email..."
              value={filters.email}
              onChange={(e) => setFilters((p) => ({ ...p, email: e.target.value }))}
            />
            <input
              placeholder="Address..."
              value={filters.address}
              onChange={(e) => setFilters((p) => ({ ...p, address: e.target.value }))}
            />
            <select
              value={filters.role}
              onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">Normal User</option>
              <option value="store_owner">Store Owner</option>
            </select>
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="empty-state">No users found</div>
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
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.address}</td>
                    <td><span className="role-tag">{roleLabel[user.role] || user.role}</span></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => viewUser(user.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>User Details</h2>
            <div style={{ display: 'grid', gap: 12 }}>
              <div><strong>Name:</strong> {selectedUser.name}</div>
              <div><strong>Email:</strong> {selectedUser.email}</div>
              <div><strong>Address:</strong> {selectedUser.address}</div>
              <div><strong>Role:</strong> <span className="role-tag">{roleLabel[selectedUser.role]}</span></div>
              {selectedUser.role === 'store_owner' && (
                <>
                  {selectedUser.storeName && (
                    <div><strong>Store:</strong> {selectedUser.storeName}</div>
                  )}
                  <div>
                    <strong>Store Rating:</strong>{' '}
                    {selectedUser.storeRating !== null && selectedUser.storeRating !== undefined
                      ? `${selectedUser.storeRating} ★`
                      : 'No ratings yet'}
                  </div>
                </>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setSelectedUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
