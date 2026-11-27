import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useProfile } from '../context/ProfileContext';

const initialForm = {
  title: '',
  description: '',
  category: 'Productivity',
  frequency: 'daily',
  target: 1,
  unit: 'times'
};

const DashboardPage = () => {
  const { activeProfile, removeProfile, refreshProfiles } = useProfile();
  const navigate = useNavigate();

  const [habits, setHabits] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadHabits = async () => {
    try {
      setLoading(true);
      const query = categoryFilter !== 'All' ? `?category=${encodeURIComponent(categoryFilter)}` : '';
      const res = await apiFetch(`/habits${query}`);
      setHabits(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHabits();
  }, [categoryFilter, activeProfile?._id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'target' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await apiFetch(`/habits/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form)
        });
        setMessage('Habit updated!');
        setEditingId(null);
      } else {
        await apiFetch('/habits', {
          method: 'POST',
          body: JSON.stringify(form)
        });
        setMessage('Habit created!');
      }
      setForm(initialForm);
      await loadHabits();
      refreshProfiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (habit) => {
    setEditingId(habit._id);
    setForm({
      title: habit.title,
      description: habit.description || '',
      category: habit.category,
      frequency: habit.frequency,
      target: habit.target,
      unit: habit.unit || 'times'
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit and all check-in logs?')) return;
    try {
      await apiFetch(`/habits/${id}`, { method: 'DELETE' });
      setMessage('Habit deleted.');
      await loadHabits();
      refreshProfiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleCheckIn = async (habit) => {
    setError('');
    setMessage('');
    try {
      if (habit.checkedInToday) {
        await apiFetch(`/checkins/${habit._id}`, { method: 'DELETE' });
        setMessage(`Unchecked "${habit.title}" for today.`);
      } else {
        await apiFetch('/checkins', {
          method: 'POST',
          body: JSON.stringify({ habitId: habit._id, completedCount: habit.target })
        });
        setMessage(`Checked in "${habit.title}" for today!`);
      }
      await loadHabits();
      refreshProfiles();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveCurrentProfile = async () => {
    if (!activeProfile) return;
    const ok = window.confirm(
      `Permanently remove profile "${activeProfile.name}" and all its habits and check-ins?`
    );
    if (!ok) return;
    try {
      await removeProfile(activeProfile._id);
      navigate('/profiles');
    } catch (err) {
      setError(err.message);
    }
  };

  const completedTodayCount = habits.filter((h) => h.checkedInToday).length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.longestStreak || 0), 0);

  return (
    <div className="container">
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <span className="avatar-pill">{activeProfile?.avatar || '👤'}</span>
          <div>
            <h2 style={{ marginBottom: '0.1rem' }}>{activeProfile?.name}&apos;s Habit Dashboard</h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {activeProfile?.bio || 'Track daily consistency and build streaks'}
            </p>
          </div>
        </div>
        <button onClick={handleRemoveCurrentProfile} className="btn btn-danger">
          Remove This Profile
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Active Habits</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{habits.length}</div>
        </div>
        <div className="card">
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Completed Today</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#16a34a' }}>
            {completedTodayCount} / {habits.length}
          </div>
        </div>
        <div className="card">
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Best Streak</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#d97706' }}>{bestStreak} days</div>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Habit' : 'Create New Habit'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>Habit Title</label>
              <input
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g., Read 20 pages"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="Productivity">Productivity</option>
                <option value="Health">Health</option>
                <option value="Fitness">Fitness</option>
                <option value="Learning">Learning</option>
                <option value="Mindfulness">Mindfulness</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label>Frequency</label>
              <select name="frequency" value={form.frequency} onChange={handleChange}>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div className="form-group">
              <label>Daily Target</label>
              <input
                name="target"
                type="number"
                min={1}
                max={100}
                required
                value={form.target}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <input
                name="unit"
                value={form.unit}
                onChange={handleChange}
                placeholder="pages, mins, glasses..."
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description (optional)</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Short motivation or reminder"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Habit'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>My Habits</h3>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        >
          <option value="All">All Categories</option>
          <option value="Productivity">Productivity</option>
          <option value="Health">Health</option>
          <option value="Fitness">Fitness</option>
          <option value="Learning">Learning</option>
          <option value="Mindfulness">Mindfulness</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {loading ? (
        <div className="card">Loading habits...</div>
      ) : habits.length === 0 ? (
        <div className="card">No habits found. Create your first habit above!</div>
      ) : (
        <div className="grid-2">
          {habits.map((habit) => (
            <div key={habit._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="badge">{habit.category}</span>
                  <span className="badge badge-streak">
                    Current: {habit.currentStreak}d | Best: {habit.longestStreak}d
                  </span>
                </div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{habit.title}</h4>
                {habit.description && (
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{habit.description}</p>
                )}
                <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem' }}>
                  Goal: <strong>{habit.target} {habit.unit}</strong> ({habit.frequency}) • Total Check-ins: {habit.totalCheckIns}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleToggleCheckIn(habit)}
                  className={`btn ${habit.checkedInToday ? 'btn-success' : 'btn-primary'}`}
                >
                  {habit.checkedInToday ? '✓ Checked In Today' : 'Check In Today'}
                </button>
                <button onClick={() => handleEdit(habit)} className="btn btn-outline">
                  Edit
                </button>
                <button onClick={() => handleDelete(habit._id)} className="btn btn-danger">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
