import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useProfile } from '../context/ProfileContext';

const AdminPage = () => {
  const { activeProfile, removeProfile } = useProfile();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivity = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/admin/activity');
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  const handleRemoveProfile = async (profile) => {
    if (!window.confirm(`Remove profile "${profile.name}" and all associated habits/check-ins?`)) return;
    try {
      await removeProfile(profile._id);
      loadActivity();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1.25rem' }}>Admin – Overall Profile Activity</h2>
      {error && <div className="alert-error">{error}</div>}
      {loading || !data ? (
        <div className="card">Loading platform activity...</div>
      ) : (
        <>
          <div className="grid-3">
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Total Profiles</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{data.summary.totalUsers}</div>
            </div>
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Total Habits Created</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{data.summary.totalHabits}</div>
            </div>
            <div className="card">
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Total Check-Ins</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#16a34a' }}>
                {data.summary.totalCheckIns}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Profile Activity Overview</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Profile</th>
                  <th>Role</th>
                  <th>Habits</th>
                  <th>Check-Ins</th>
                  <th>Last Active</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <span style={{ marginRight: '0.4rem' }}>{u.avatar || '👤'}</span>
                      <strong>{u.name}</strong>
                    </td>
                    <td><span className="badge">{u.role}</span></td>
                    <td>{u.habitCount}</td>
                    <td>{u.checkInCount}</td>
                    <td>{u.lastCheckInDate || 'Never'}</td>
                    <td>
                      {u._id !== activeProfile?._id && (
                        <button
                          onClick={() => handleRemoveProfile(u)}
                          className="btn btn-danger"
                          style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }}
                        >
                          Remove Profile
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminPage;
