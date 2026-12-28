import { useState } from 'react';

const empty = { title: '', description: '', category: 'General', priority: 2, status: 'todo', deadline: '' };
const toDateInput = (d) => (d ? new Date(d).toLocaleDateString('en-CA') : '');

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState(() => task
    ? Object.fromEntries(Object.keys(empty).map((k) => [k, k === 'deadline' ? toDateInput(task[k]) : task[k]]))
    : empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      // a deadline means the end of that day in the user's time zone
      await onSave({ ...form, deadline: form.deadline ? new Date(`${form.deadline}T23:59:59`).toISOString() : null });
      if (!task) setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel">
      <h2>{task ? 'Edit task' : 'New task'}</h2>
      <label>Title<input name="title" maxLength={120} value={form.title} onChange={set} required /></label>
      <label>Description<textarea name="description" rows={3} maxLength={2000} value={form.description} onChange={set} /></label>
      <label>Category<input name="category" maxLength={40} value={form.category} onChange={set} required /></label>
      <label>Priority
        <select name="priority" value={form.priority} onChange={set}>
          <option value="3">High</option><option value="2">Medium</option><option value="1">Low</option>
        </select>
      </label>
      <label>Status
        <select name="status" value={form.status} onChange={set}>
          <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
        </select>
      </label>
      <label>Deadline<input name="deadline" type="date" value={form.deadline} onChange={set} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : 'Add task'}</button>
      {task && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
