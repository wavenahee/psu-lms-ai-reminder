// Cloudflare Worker สำหรับเป็นตัวกลางดึงไฟล์ปฏิทิน (.ics) จาก PSU LMS
// วิธีใช้: สร้าง Worker ฟรีที่ dash.cloudflare.com แล้วก๊อปโค้ดนี้ไปวางและกด Deploy

export default {
  async fetch(request) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const target = url.searchParams.get('url');

    if (!target || !/^https:\/\/[a-z0-9.-]*psu\.ac\.th\//i.test(target)) {
      return new Response('Invalid or missing PSU LMS URL', {
        status: 400,
        headers: corsHeaders
      });
    }

    try {
      const upstream = await fetch(target, {
        headers: { 'User-Agent': 'PSU-LMS-AI-Reminder/1.0' }
      });
      const text = await upstream.text();
      return new Response(text, {
        status: upstream.status,
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/calendar; charset=utf-8'
        }
      });
    } catch (err) {
      return new Response(`Fetch failed: ${err.message}`, {
        status: 502,
        headers: corsHeaders
      });
    }
  }
};
