import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/useAuth';
import { Logo } from '../components/Shared';

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (mode === 'register' && form.password !== form.confirm) {
      return toast.error('Passwords do not match');
    }
    if (mode === 'register' && form.password.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    setBusy(true);
    try {
      await (mode === 'login' ? login(form) : register(form));
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-shell">
      <Link className="back" to="/">← Back home</Link>
      <form className="auth-card" onSubmit={submit}>
        <Logo />
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>{mode === 'login' ? 'Sign in to continue your plan.' : 'Start planning smarter today.'}</p>
        {mode === 'register' && (
          <label>
            Full name
            <input
              required
              value={form.name}
              onChange={event => setForm({ ...form, name: event.target.value })}
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            required
            value={form.email}
            onChange={event => setForm({ ...form, email: event.target.value })}
          />
        </label>
        <label>
          Password
          <div className="password">
            <input
              type={show ? 'text' : 'password'}
              required
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
            />
            <button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
        </label>
        {mode === 'register' && (
          <label>
            Confirm password
            <input
              type={show ? 'text' : 'password'}
              required
              value={form.confirm}
              onChange={event => setForm({ ...form, confirm: event.target.value })}
            />
          </label>
        )}
        <button className="btn primary full" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
        <span className="auth-link">
          {mode === 'login'
            ? <>New to TaskPilot? <Link to="/register">Create account</Link></>
            : <>Already have an account? <Link to="/login">Sign in</Link></>}
        </span>
      </form>
    </main>
  );
}
