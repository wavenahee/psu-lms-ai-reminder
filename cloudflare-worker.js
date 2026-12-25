// Hardened Cloudflare Worker for PSU LMS AI Reminder
// Deploy at https://dash.cloudflare.com -> Workers & Pages -> Edit code

const ALLOWED_ORIGIN = 'https://wavenahee.github.io';
const ALLOWED_HOST = 'lms.psu.ac.th';
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const TIMEOUT_MS = 10000;

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    const corsHeaders = {
      'Access-Control-Allow-Origin': origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
      'X-Content-Type-Options': 'nosniff'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    if (origin && origin !== ALLOWED_ORIGIN) {
      return new Response('Forbidden Origin', { status: 403, headers: corsHeaders });
    }

    const target = new URL(request.url).searchParams.get('url');
    if (!target) {
      return new Response('Missing url parameter', { status: 400, headers: corsHeaders });
    }

    let parsed;
    try {
      parsed = new URL(target);
    } catch {
      return new Response('Invalid URL', { status: 400, headers: corsHeaders });
    }

    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname.toLowerCase() !== ALLOWED_HOST ||
      !parsed.pathname.startsWith('/calendar/')
    ) {
      return new Response('URL not allowed (must be https://lms.psu.ac.th/calendar/...)', {
        status: 400,
        headers: corsHeaders
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const upstream = await fetch(parsed.toString(), {
        headers: { 'User-Agent': 'PSU-LMS-AI-Reminder/2.0' },
        redirect: 'manual',
        signal: controller.signal
      });

      if (upstream.status >= 300 && upstream.status < 400) {
        return new Response('Upstream redirect blocked', { status: 502, headers: corsHeaders });
      }

      if (!upstream.ok) {
        return new Response(`Upstream error (${upstream.status})`, {
          status: upstream.status,
          headers: corsHeaders
        });
      }

      const buf = await upstream.arrayBuffer();
      if (buf.byteLength > MAX_BYTES) {
        return new Response('Calendar response too large', { status: 413, headers: corsHeaders });
      }

      const text = new TextDecoder('utf-8').decode(buf);
      if (!text.includes('BEGIN:VCALENDAR')) {
        return new Response('Upstream did not return a valid ICS calendar', {
          status: 502,
          headers: corsHeaders
        });
      }

      return new Response(text, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/calendar; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      });
    } catch (err) {
      const msg = err && err.name === 'AbortError' ? 'Upstream timeout' : 'Upstream fetch failed';
      return new Response(msg, { status: 504, headers: corsHeaders });
    } finally {
      clearTimeout(timer);
    }
  }
};
