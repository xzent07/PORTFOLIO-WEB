import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i] ^ bb[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const { command } = await req.json();
    const secret = Deno.env.get('GALLERY_SECRET') ?? '';
    if (!secret || typeof command !== 'string' || !timingSafeEqual(command.trim(), secret)) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const bucket = Deno.env.get('GALLERY_BUCKET') ?? 'xzent2025-private';

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: files, error: listErr } = await supabase.storage.from(bucket).list('', {
      limit: 200,
      sortBy: { column: 'name', order: 'asc' },
    });
    if (listErr) throw listErr;

    const paths = (files ?? [])
      .filter((f) => f.name && !f.name.startsWith('.'))
      .map((f) => f.name);

    const { data: signed, error: signErr } = await supabase.storage
      .from(bucket)
      .createSignedUrls(paths, 1800); // 30-minute expiry
    if (signErr) throw signErr;

    const urls: Record<string, string> = {};
    for (const item of signed ?? []) {
      if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
    }

    return new Response(JSON.stringify({ ok: true, expiresIn: 1800, urls }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
