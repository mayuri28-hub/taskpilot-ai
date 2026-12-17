import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/useAuth';

export default function Settings() {
  const { user, setUser, theme, setTheme, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const profile = async event => {
    event.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.patch('/auth/profile', { name });
      setUser(data.data);
      sessionStorage.setItem('taskpilot_user', JSON.stringify(data.data));
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setBusy(false);
    }
  };

  const change = async event => {
    event.preventDefault();
    try {
      await api.patch('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password change failed');
    }
  };

  return (
    <>
      <div className="page-title">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile and preferences.</p>
        </div>
      </div>
      <div className="settings-grid">
        <form className="panel" onSubmit={profile}>
          <h3>Profile</h3>
          <label>
            Name
            <input value={name} onChange={event => setName(event.target.value)} required />
          </label>
          <label>
            Email
            <input value={user?.email || ''} disabled />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
        <form className="panel" onSubmit={change}>
          <h3>Change password</h3>
          <label>
            Current password
            <input
              type="password"
              value={passwords.currentPassword}
              onChange={event => setPasswords({ ...passwords, currentPassword: event.target.value })}
              required
            />
          </label>
          <label>
            New password
            <input
              type="password"
              minLength={8}
              value={passwords.newPassword}
              onChange={event => setPasswords({ ...passwords, newPassword: event.target.value })}
              required
            />
          </label>
          <button className="btn primary">Change password</button>
        </form>
        <section className="panel">
          <h3>Appearance</h3>
          <div className="theme-options">
            <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}>
              <Sun />Light
            </button>
            <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>
              <Moon />Dark
            </button>
          </div>
          <button
            className="btn danger"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            <LogOut size={16} />Logout
          </button>
        </section>
      </div>
    </>
  );
}
