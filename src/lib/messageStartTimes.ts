import { supabase } from '@/lib/supabase';
import { getBranchId, getSessionStart, getAccountKey } from '@/lib/branch';

const TABLE = 'message_start_times';

/** Read the locally cached start time (if any) for this account + date. */
function readLocal(date: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(`sendMessageStart_${getAccountKey()}_${date}`);
  } catch {
    return null;
  }
}

function writeLocal(date: string, time: string | null) {
  if (typeof window === 'undefined') return;
  try {
    const key = `sendMessageStart_${getAccountKey()}_${date}`;
    if (time) localStorage.setItem(key, time);
    else localStorage.removeItem(key);
  } catch {
    // storage unavailable
  }
}

/** Fetch the saved start time from the database (falls back to local cache). */
export async function fetchSavedSendMessageStart(date: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('start_time')
      .eq('account', getAccountKey())
      .eq('date', date)
      .maybeSingle();
    if (!error && data?.start_time) {
      writeLocal(date, data.start_time);
      return data.start_time;
    }
  } catch (e) {
    // table may not exist yet or network error; fall back to local cache
    console.error('fetchSavedSendMessageStart failed:', e);
  }
  return readLocal(date);
}

/** Persist a start time for this account + date. Unchanged (default) values are removed. */
export async function saveSendMessageStart(date: string, time: string): Promise<void> {
  const defaultStart = getSessionStart(getBranchId(), date);
  // Keep a local cache for instant reopen.
  if (!time || time === defaultStart) {
    writeLocal(date, null);
  } else {
    writeLocal(date, time);
  }

  try {
    if (!time || time === defaultStart) {
      await supabase
        .from(TABLE)
        .delete()
        .eq('account', getAccountKey())
        .eq('date', date);
    } else {
      await supabase.from(TABLE).upsert(
        {
          account: getAccountKey(),
          date,
          start_time: time,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'account,date' }
      );
    }
  } catch (e) {
    console.error('saveSendMessageStart failed:', e);
  }
}