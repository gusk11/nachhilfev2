// Echtzeit-Kanal der Live-Stunde über Supabase Realtime (Broadcast).
// Ist er eingerichtet (NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY), gehen Änderungen direkt von
// Browser zu Browser (unter 0,1 s). Die Datenbank bleibt der Speicher, die Abfrage in shared.tsx das Sicherheitsnetz:
// ohne die beiden Angaben oder bei Verbindungsproblemen läuft alles wie bisher über die Abfrage.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const realtimeConfigured = !!(URL_ && KEY);

const MAX_BYTES = 200_000; // größere Nachrichten nimmt Realtime nicht an: die holt die Abfrage

export type Rt = { send: (event: string, payload: unknown) => boolean; close: () => void };

export async function joinRealtime(room: string, onMsg: (event: string, payload: unknown) => void, onStatus: (ok: boolean) => void): Promise<Rt | null> {
  if (!URL_ || !KEY) return null;
  try {
    const { RealtimeClient } = await import('@supabase/realtime-js');
    const client = new RealtimeClient(`${URL_.replace(/\/+$/, '').replace(/^http/, 'ws')}/realtime/v1`, { params: { apikey: KEY } });
    const ch = client.channel(`lernreise:${room}`, { config: { broadcast: { self: false, ack: false } } });
    let ok = false;
    ch.on('broadcast', { event: '*' }, (m: { event: string; payload: unknown }) => onMsg(m.event, m.payload));
    ch.subscribe((status) => {
      ok = status === 'SUBSCRIBED';
      onStatus(ok);
    });
    return {
      send: (event, payload) => {
        if (!ok) return false;
        try {
          if (JSON.stringify(payload).length > MAX_BYTES) return false;
          void ch.send({ type: 'broadcast', event, payload: payload as Record<string, unknown> });
          return true;
        } catch {
          return false;
        }
      },
      close: () => {
        ok = false;
        void client.removeChannel(ch);
        client.disconnect();
      },
    };
  } catch {
    return null;
  }
}
