export default function Stats({ stats }) {
  return (
    <section className="stats">
      <p><b>{stats.progress}%</b> complete</p>
      <progress value={stats.progress} max="100" aria-label="Progress" />
      <p>{stats.total} total, {stats.todo} to do, {stats['in-progress']} in progress, {stats.done} done, {stats.overdue} overdue</p>
    </section>
  );
}
