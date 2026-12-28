import { useState } from 'react';
import { api } from '../api.js';

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>{isNew ? 'Create your account' : 'Log in'}</h1>
      <form onSubmit={submit} className="panel">
        {isNew && <input name="name" placeholder="Name" aria-label="Name" value={form.name} onChange={set} required />}
        <input name="email" type="email" placeholder="Email" aria-label="Email" value={form.email} onChange={set} required />
        <input name="password" type="password" placeholder="Password (8+ characters)" aria-label="Password" minLength={8} value={form.password} onChange={set} required />
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}
