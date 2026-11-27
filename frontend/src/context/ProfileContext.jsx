import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../services/api';

const ProfileContext = createContext(null);

export const ProfileProvider = ({ children }) => {
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfiles = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/profiles');
      const list = res.data || [];
      setProfiles(list);

      const savedId = localStorage.getItem('activeProfileId');
      const found = list.find((p) => p._id === savedId);
      if (found) {
        setActiveProfile(found);
      } else {
        localStorage.removeItem('activeProfileId');
        setActiveProfile(null);
      }
    } catch {
      setProfiles([]);
      setActiveProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfiles();
  }, [refreshProfiles]);

  const selectProfile = (profile) => {
    if (!profile) {
      localStorage.removeItem('activeProfileId');
      setActiveProfile(null);
      return;
    }
    localStorage.setItem('activeProfileId', profile._id);
    setActiveProfile(profile);
  };

  const createProfile = async ({ name, avatar, bio, role }) => {
    const res = await apiFetch('/profiles', {
      method: 'POST',
      body: JSON.stringify({ name, avatar, bio, role })
    });
    await refreshProfiles();
    selectProfile(res.data);
    return res.data;
  };

  const updateProfile = async (id, updates) => {
    const res = await apiFetch(`/profiles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    await refreshProfiles();
    return res.data;
  };

  const removeProfile = async (id) => {
    const res = await apiFetch(`/profiles/${id}`, {
      method: 'DELETE'
    });
    if (localStorage.getItem('activeProfileId') === id) {
      localStorage.removeItem('activeProfileId');
      setActiveProfile(null);
    }
    await refreshProfiles();
    return res;
  };

  return (
    <ProfileContext.Provider
      value={{
        profiles,
        activeProfile,
        loading,
        refreshProfiles,
        selectProfile,
        createProfile,
        updateProfile,
        removeProfile
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
