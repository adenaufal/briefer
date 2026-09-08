// Cloudflare Pages Function: POST /api/generate
// Forwards one prompt to the chosen provider with the caller's own API key.
// Nothing is stored. The key only passes through for this single request.

const UPSTREAM = {
  openai: (model, key, system, user) => ({
    url: 'https://api.openai.com/v1/chat/completions',
    headers: { authorization: `Bearer ${key}` },
    body: { model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] },
    text: (j) => j.choices?.[0]?.message?.content,
  }),
  deepseek: (model, key, system, user) => ({
    url: 'https://api.deepseek.com/chat/completions',
    headers: { authorization: `Bearer ${key}` },
    body: { model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] },
    text: (j) => j.choices?.[0]?.message?.content,
  }),
  anthropic: (model, key, system, user) => ({
    url: 'https://api.anthropic.com/v1/messages',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: { model, max_tokens: 16000, system, messages: [{ role: 'user', content: user }] },
    text: (j) => j.content?.filter((b) => b.type === 'text').map((b) => b.text).join(''),
  }),
  gemini: (model, key, system, user) => ({
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    headers: { 'x-goog-api-key': key },
    body: { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }] },
    text: (j) => j.candidates?.[0]?.content?.parts?.filter((p) => p.text && !p.thought).map((p) => p.text).join(''),
  }),
};

const err = (status, message) => Response.json({ error: String(message) }, { status });

export async function onRequestPost({ request }) {
  let p;
  try { p = await request.json(); } catch { return err(400, 'Body must be JSON'); }
  const { provider, model, apiKey, system = '', user } = p || {};
  const make = UPSTREAM[provider];
  if (!make || !model || !apiKey || !user) return err(400, 'Missing provider, model, apiKey or user');

  const { url, headers, body, text } = make(model, apiKey, system, user);
  let r;
  try {
    r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  } catch (e) {
    return err(502, `Provider unreachable: ${e.message}`);
  }
  const raw = await r.text();
  let j = null;
  try { j = JSON.parse(raw); } catch {}
  if (!r.ok) return err(r.status, j?.error?.message || (typeof j?.error === 'string' && j.error) || raw.slice(0, 500) || `HTTP ${r.status}`);
  if (j?.stop_reason === 'refusal') return err(422, 'Provider declined this request');

  const out = text(j);
  if (!out) return err(502, 'Empty response from provider');
  return Response.json({ text: out });
}
