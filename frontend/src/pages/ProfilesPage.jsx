import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';

const AVATAR_OPTIONS = ['👤', '🚀', '🎯', '💪', '📚', '🧘', '🔥', '🛡️'];

const ProfilesPage = () => {
  const {
    profiles,
    activeProfile,
    loading,
    selectProfile,
    createProfile,
    updateProfile,
    removeProfile
  } = useProfile();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', avatar: '🚀', bio: '', role: 'user' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleOpenProfile = (profile) => {
    selectProfile(profile);
    navigate(profile.role === 'admin' ? '/admin' : '/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      if (editingId) {
        await updateProfile(editingId, form);
        setMessage('Profile updated!');
        setEditingId(null);
        setForm({ name: '', avatar: '🚀', bio: '', role: 'user' });
      } else {
        const created = await createProfile(form);
        navigate(created.role === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (profile) => {
    setEditingId(profile._id);
    setForm({
      name: profile.name,
      avatar: profile.avatar || '👤',
      bio: profile.bio || '',
      role: profile.role || 'user'
    });
  };

  const handleDeleteProfile = async (profile) => {
    const confirmed = window.confirm(
      `Remove profile "${profile.name}"? This will permanently delete all habits and check-ins linked to this profile.`
    );
    if (!confirmed) return;

    setError('');
    setMessage('');
    try {
      const res = await removeProfile(profile._id);
      setMessage(res.message || 'Profile removed.');
      if (editingId === profile._id) {
        setEditingId(null);
        setForm({ name: '', avatar: '🚀', bio: '', role: 'user' });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '1.25rem' }}>
        <h2>Who&apos;s Tracking Today?</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
          Select a profile to open its habits &amp; streaks, create a new profile, or permanently remove an existing profile.
        </p>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      {loading ? (
        <div className="card">Loading profiles...</div>
      ) : (
        <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
          {profiles.map((p) => {
            const isCurrent = activeProfile?._id === p._id;
            return (
              <div
                key={p._id}
                className={`card profile-card ${isCurrent ? 'active-profile' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="avatar-pill">{p.avatar || '👤'}</span>
                    <span className="badge">{p.role}</span>
                  </div>
                  <h3 style={{ marginBottom: '0.2rem' }}>{p.name}</h3>
                  {p.bio && (
                    <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{p.bio}</p>
                  )}
                  <p style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '1rem' }}>
                    {p.habitCount ?? 0} habits • {p.checkInCount ?? 0} check-ins
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button onClick={() => handleOpenProfile(p)} className="btn btn-primary" style={{ flex: 1 }}>
                    {isCurrent ? 'Continue' : 'Select'}
                  </button>
                  <button onClick={() => startEdit(p)} className="btn btn-outline">
                    Edit
                  </button>
                  <button onClick={() => handleDeleteProfile(p)} className="btn btn-danger">
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card" style={{ maxWidth: '560px' }}>
        <h3 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Profile' : 'Create New Profile'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>Profile Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Anurag"
              />
            </div>

            <div className="form-group">
              <label>Profile Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="user">User (Personal Habit Tracker)</option>
                <option value="admin">Admin (Overall Activity View)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Choose Avatar</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, avatar: emoji }))}
                  className="btn btn-outline"
                  style={{
                    fontSize: '1.25rem',
                    padding: '0.35rem 0.65rem',
                    borderColor: form.avatar === emoji ? '#0284c7' : '#cbd5e1',
                    background: form.avatar === emoji ? '#e0f2fe' : '#fff'
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Bio / Focus Goal (optional)</label>
            <input
              type="text"
              maxLength={160}
              value={form.bio}
              onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
              placeholder="e.g., Morning workout & coding streak"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Save Profile' : 'Create & Open Profile'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: '', avatar: '🚀', bio: '', role: 'user' });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilesPage;
