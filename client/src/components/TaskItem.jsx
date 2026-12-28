const priorities = { 1: 'Low', 2: 'Medium', 3: 'High' };

export default function TaskItem({ task, onEdit, onStatus, onDelete }) {
  const overdue = task.status !== 'done' && task.deadline && new Date(task.deadline) < new Date();
  return (
    <li className={`task p${task.priority}`}>
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}
      <p className={overdue ? 'error' : 'muted'}>
        {priorities[task.priority]} priority, {task.category}
        {task.deadline && `, due ${new Date(task.deadline).toLocaleDateString()}`}
        {overdue && ' (overdue)'}
      </p>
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
