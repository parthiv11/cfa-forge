// Supabase Edge Function: ai-tutor
// Deploy: supabase functions deploy ai-tutor
// Optional secret: OPENAI_API_KEY — if unset, returns retrieval-style guidance from request notes.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = (await req.json()) as {
      query?: string;
      notes?: { name: string; text: string }[];
    };
    const query = (body.query || '').trim();
    if (!query) {
      return new Response(JSON.stringify({ error: 'query required' }), {
        status: 400,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    const notes = body.notes || [];
    const snippets = notes
      .flatMap((n) => {
        const t = n.text.toLowerCase();
        const tokens = query.toLowerCase().split(/\W+/).filter((x) => x.length > 2);
        const hit = tokens.some((tok) => t.includes(tok));
        return hit ? [`[${n.name}] ${n.text.slice(0, 800)}`] : [];
      })
      .slice(0, 4);

    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (apiKey) {
      const context = snippets.join('\n\n') || 'No user notes matched; answer from general CFA L1 knowledge carefully.';
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are CFA Forge tutor. Prefer the provided USER NOTES. Do not invent proprietary third-party curriculum text. Be concise.',
            },
            { role: 'user', content: `NOTES:\n${context}\n\nQUESTION:\n${query}` },
          ],
          temperature: 0.2,
        }),
      });
      const data = await r.json();
      const content = data?.choices?.[0]?.message?.content || 'No response';
      return new Response(
        JSON.stringify({ content, citations: snippets.map((_, i) => `note-${i + 1}`) }),
        { headers: { ...cors, 'Content-Type': 'application/json' } },
      );
    }

    const content = snippets.length
      ? `From your workspace notes:\n\n${snippets.join('\n\n')}`
      : 'No matching notes on the server. The client will use local CFA Forge bank retrieval.';

    return new Response(
      JSON.stringify({
        content,
        citations: snippets.map((s, i) => `note-${i + 1}:${s.slice(0, 24)}`),
      }),
      { headers: { ...cors, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});
