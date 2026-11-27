import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';

const Navbar = () => {
  const { activeProfile, selectProfile } = useProfile();
  const navigate = useNavigate();

  const handleSwitchProfile = () => {
    selectProfile(null);
    navigate('/profiles');
  };

  return (
    <nav className="navbar">
      <div>
        <Link to="/" className="brand">
          HabitHub
        </Link>
        <NavLink to="/profiles">Profiles</NavLink>
        {activeProfile && (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/reports">Reports</NavLink>
            {activeProfile.role === 'admin' && <NavLink to="/admin">Admin Activity</NavLink>}
          </>
        )}
      </div>
      <div>
        {activeProfile ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
              {activeProfile.avatar} <strong>{activeProfile.name}</strong> ({activeProfile.role})
            </span>
            <button
              onClick={handleSwitchProfile}
              className="btn btn-outline"
              style={{ color: '#fff', borderColor: '#475569', padding: '0.4rem 0.75rem' }}
            >
              Switch / Manage Profiles
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No active profile selected</span>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
