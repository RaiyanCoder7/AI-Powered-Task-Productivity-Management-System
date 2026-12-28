export default function Stats({ stats }) {
  return (
    <section className="stats">
      <p><b>{stats.progress}%</b> complete</p>
      <progress value={stats.progress} max="100" aria-label="Progress" />
      <div className="counts">
        <span>{stats.total} total</span>
        <span>{stats.todo} to do</span>
        <span>{stats['in-progress']} in progress</span>
        <span>{stats.done} done</span>
        <span>{stats.overdue} overdue</span>
      </div>
    </section>
  );
}
