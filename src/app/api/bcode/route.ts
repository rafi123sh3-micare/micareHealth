import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('code');
  const code = (raw || '').trim().replace(/\s+/g, '');

  if (!code) {
    return NextResponse.json({ error: 'Missing param code (bcode)' }, { status: 400 });
  }

  const MAX_ATTEMPTS = 3;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('id')
        .eq('bcode', code)
        .maybeSingle();

      if (error) {
        console.error('[bcode] attempt', attempt, 'db error:', JSON.stringify(error), 'code:', code);
        if (attempt < MAX_ATTEMPTS) {
          await sleep(200 * attempt);
          continue;
        }
        return NextResponse.json({ error: 'server error' }, { status: 500 });
      }

      if (!data) {
        console.warn('[bcode] not found, code:', code);
        return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
      }

      return NextResponse.redirect(
        `https://carescriptrx.vercel.app/dashboard/doctor/prescribe?patient_id=${data.id}`
      );
    } catch (err) {
      console.error('[bcode] attempt', attempt, 'exception:', err, 'code:', code);
      if (attempt < MAX_ATTEMPTS) {
        await sleep(200 * attempt);
        continue;
      }
      return NextResponse.json({ error: 'server error' }, { status: 400 });
    }
  }

  return NextResponse.json({ error: 'server error' }, { status: 500 });
}
