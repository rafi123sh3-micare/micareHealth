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
    return NextResponse.json({ error: 'Missing code' }, { status: 400 });
  }

  const MAX_ATTEMPTS = 3;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('id, name, phone, age, bcode')
        .eq('bcode', code)
        .maybeSingle();

      if (error) {
        lastError = error;
        console.error('[patient-by-bcode] attempt', attempt, 'db error:', JSON.stringify(error), 'code:', code);
        if (attempt < MAX_ATTEMPTS) {
          await sleep(200 * attempt);
          continue;
        }
        // Do not leak details to the client.
        return NextResponse.json({ error: 'server error' }, { status: 500 });
      }

      if (!data) {
        console.warn('[patient-by-bcode] not found, code:', code);
        return NextResponse.json({ error: 'not found' }, { status: 404 });
      }

      return NextResponse.json({ patient: data }, { status: 200 });
    } catch (err) {
      lastError = err;
      console.error('[patient-by-bcode] attempt', attempt, 'exception:', err, 'code:', code);
      if (attempt < MAX_ATTEMPTS) {
        await sleep(200 * attempt);
        continue;
      }
      return NextResponse.json({ error: 'server error' }, { status: 500 });
    }
  }

  console.error('[patient-by-bcode] exhausted retries, lastError:', lastError, 'code:', code);
  return NextResponse.json({ error: 'server error' }, { status: 500 });
}