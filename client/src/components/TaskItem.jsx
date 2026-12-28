const priorities = { 1: 'Low', 2: 'Medium', 3: 'High' };

export default function TaskItem({ task, onEdit, onStatus, onSteps, onDelete }) {
  const overdue = task.status !== 'done' && task.deadline && new Date(task.deadline) < new Date();
  return (
    <li className="task">
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}
      {task.subtasks?.map((s, i) => (
        <label key={s._id} className="step">
          <input type="checkbox" checked={s.done}
            onChange={() => onSteps(task.subtasks.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
          {s.title}
        </label>
      ))}
      <div className="tags">
        <span className={`p${task.priority}`}>{priorities[task.priority]} priority</span>
        <span>{task.category}</span>
        {task.deadline && <span>Due {new Date(task.deadline).toLocaleDateString()}</span>}
        {overdue && <span className="late">Overdue</span>}
      </div>
      <div className="actions">
        <select aria-label={`Status of ${task.title}`} value={task.status} onChange={(e) => onStatus(e.target.value)}>
          <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
        </select>
        <button className="link" onClick={() => onEdit(task)}>Edit</button>
        <button className="link" onClick={onDelete}>Delete</button>
      </div>
    </li>
  );
}
