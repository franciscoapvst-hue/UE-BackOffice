import { supabase } from '../config/supabase';

const MS_URL = 'http://localhost:3000';

async function sendToFile(level: string, event: string, message: string) {
  try {
    await fetch(`${MS_URL}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level, event, message }),
    });
  } catch {
    // microservicio no disponible, continúa sin problema
  }
}

async function sendToSupabase(level: string, event: string, message: string) {
  try {
    await supabase.from('logs').insert({
      service: 'ue-backoffice',
      level,
      event,
      metadata: { message },
    });
  } catch {
    // supabase no disponible
  }
}

export async function logError(context: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[${context}]`, message);
  await Promise.all([
    sendToFile('error', context, message),
    sendToSupabase('error', context, message),
  ]);
}

export async function logInfo(context: string, message: string) {
  console.info(`[${context}]`, message);
  await Promise.all([
    sendToFile('info', context, message),
    sendToSupabase('info', context, message),
  ]);
}
