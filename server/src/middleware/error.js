export function errorHandler(err, req, res, next) {
  if (err.name === 'ZodError') {
    const issue = err.issues[0];
    return res.status(400).json({ message: `${issue.path.join('.')}: ${issue.message}` });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}
