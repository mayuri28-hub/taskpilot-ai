import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChartNoAxesCombined,
  CheckCircle2,
  Columns3,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  X
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

const navItems = [
  ['/dashboard', 'Overview', LayoutDashboard],
  ['/tasks', 'My Tasks', ListTodo],
  ['/kanban', 'Kanban Board', Columns3],
  ['/ai', 'AI Assistant', Sparkles],
  ['/analytics', 'Analytics', ChartNoAxesCombined],
  ['/settings', 'Settings', SettingsIcon]
];

export function Logo() {
  return (
    <Link className="logo" to="/">
      <span className="logo-mark"><CheckCircle2 size={18} /></span>
      TaskPilot <b>AI</b>
    </Link>
  );
}

export function Shell({ children, title }) {
  const { user, logout, theme, setTheme } = useAuth();
  const [open, setOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const submitSearch = event => {
    event.preventDefault();
    navigate('/tasks', { state: { search: headerSearch.trim() } });
    setHeaderSearch('');
  };

  return (
    <div className="app-shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="side-head">
          <Logo />
          <button
            className="icon-btn close"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {navItems.map(([path, label, Icon]) => (
            <Link
              key={path}
              onClick={() => setOpen(false)}
              className={location.pathname === path ? 'nav-item active' : 'nav-item'}
              to={path}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-profile">
          <span className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
          <div className="sidebar-profile-copy">
            <strong>{user?.name || 'Your workspace'}</strong>
            <small>{user?.email || 'Account profile'}</small>
          </div>
        </div>
        <button
          className="nav-item logout"
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          <LogOut size={19} />
          <span>Log out</span>
        </button>
      </aside>
      {open && <button className="overlay" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <section className="workspace">
        <header className="header">
          <button className="icon-btn menu" aria-label="Open navigation" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <h2>{title}</h2>
          {location.pathname !== '/tasks' && (
            <form className="header-search" role="search" onSubmit={submitSearch}>
              <Search aria-hidden="true" />
              <input
                aria-label="Search tasks"
                placeholder="Search your tasks"
                value={headerSearch}
                onChange={event => setHeaderSearch(event.target.value)}
              />
            </form>
          )}
          <div className="header-actions">
            <button
              className="icon-btn"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? <Moon /> : <Sun />}
            </button>
            <span className="avatar" aria-label={user?.name || 'User profile'}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
        </header>
        <main className="content">{children}</main>
      </section>
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, color }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${color}`}><Icon /></div>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
