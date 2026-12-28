const mockSteps = (title) => [
  `Define what "done" means for: ${title}`,
  'List the information and tools you need',
  'Complete a first rough version',
  'Review, fix problems and finish',
];

export async function breakIntoSteps(title, description) {
  const key = process.env.GEMINI_API_KEY;
  const mock = { steps: mockSteps(title), source: 'mock' };
  if (!key) return mock;

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Break this task into 3 to 6 short, actionable steps. Reply with a JSON array of strings only.\nTitle: ${title}\nDetails: ${description}` }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) throw new Error(`Gemini returned ${res.status}`);
    const data = await res.json();
    const parsed = JSON.parse(data.candidates[0].content.parts.map((p) => p.text || '').join(''));
    const steps = parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, 6).map((s) => s.slice(0, 200));
    if (!steps.length) throw new Error('No steps returned');
    return { steps, source: 'gemini' };
  } catch (err) {
    console.error('AI request failed:', err.message);
    return mock;
  }
}
