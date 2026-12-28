import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Stats from './Stats.jsx';
import TaskForm from './TaskForm.jsx';
import TaskItem from './TaskItem.jsx';

const initialFilters = { search: '', status: '', priority: '', category: '', sort: 'createdAt', order: 'desc' };

export default function Dashboard({ user, onLogout }) {
  const [filters, setFilters] = useState(initialFilters);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const load = useCallback(async () => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    try {
      const [list, summary] = await Promise.all([api(`/tasks?${query}`), api('/tasks/stats')]);
      setTasks(list);
      setStats(summary);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, 300); // debounce typing
    return () => clearTimeout(timer);
  }, [load]);

  async function save(data) {
    await api(editing ? `/tasks/${editing._id}` : '/tasks', { method: editing ? 'PATCH' : 'POST', body: data });
    setEditing(null);
    await load();
  }
  async function change(task, method, body) {
    try {
      await api(`/tasks/${task._id}`, { method, body });
      if (editing?._id === task._id && method === 'DELETE') setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const select = (name, label, options) => (
    <select name={name} aria-label={label} value={filters[name]} onChange={set}>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  return (
    <main>
      <header>
        <h1>{user.name}’s tasks</h1>
        <button className="link" onClick={onLogout}>Log out</button>
      </header>
      {stats && <Stats stats={stats} />}
      <div className="layout">
        <TaskForm key={editing?._id || 'new'} task={editing} onSave={save} onCancel={() => setEditing(null)} />
        <section>
          <div className="filters">
            <input name="search" placeholder="Search titles" aria-label="Search titles" value={filters.search} onChange={set} />
            <input name="category" placeholder="Category (exact)" aria-label="Category" value={filters.category} onChange={set} />
            {select('status', 'Status', [['', 'Any status'], ['todo', 'To do'], ['in-progress', 'In progress'], ['done', 'Done']])}
            {select('priority', 'Priority', [['', 'Any priority'], ['3', 'High'], ['2', 'Medium'], ['1', 'Low']])}
            {select('sort', 'Sort by', [['createdAt', 'Date added'], ['deadline', 'Deadline'], ['priority', 'Priority'], ['title', 'Title']])}
            {select('order', 'Order', [['desc', 'Descending'], ['asc', 'Ascending']])}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {loading ? <p>Loading tasks…</p> : tasks.length === 0 ? (
            <p>No tasks to show. Add one, or clear your filters.</p>
          ) : (
            <ul>
              {tasks.map((task) => (
                <TaskItem key={task._id} task={task} onEdit={setEditing}
                  onStatus={(status) => change(task, 'PATCH', { title: task.title, status })}
                  onSteps={(subtasks) => change(task, 'PATCH', { title: task.title, subtasks })}
                  onDelete={() => window.confirm('Delete this task?') && change(task, 'DELETE')} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
