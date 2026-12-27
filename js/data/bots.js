// Termux-hosted bots shown on the Personal Tracker Overview list.
// Voltaire and Kemonito stay pinned at the top; later entries keep their relative order.

export const PINNED_BOT_IDS = ['voltaire', 'kemonito'];

// Presentation preference only. Supabase enforces authorization independently.
export async function showOwnerBots(ctx) {
  if (ctx.mode !== 'cloud' || !ctx.accountId || !globalThis.crypto?.subtle) return false;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ctx.accountId));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('') ===
    '7dbc20ee27e2112e983eb714f7144a34a86ebc4b0eadb0f2a4d28555c7ea03b0';
}

export function visibleLayout(rows, showBots) {
  if (showBots || !rows.some(r => r.id === 'bots')) return rows;
  const rest = rows.filter(r => r.id !== 'bots');
  const top = Math.min(...rest.map(r => r.y));
  return rest.map(r => ({...r, y:r.y-top}));
}

export const TRACKED_BOTS = [
  { id: 'voltaire', name: 'Voltaire', kind: 'WhatsApp', host: 'Termux' },
  { id: 'kemonito', name: 'Kemonito', kind: 'Discord', host: 'Termux' },
];

export function orderedBots(list = TRACKED_BOTS) {
  const rows = Array.isArray(list) ? list.filter((bot) => bot && typeof bot.id === 'string') : [];
  const rank = (id) => {
    const index = PINNED_BOT_IDS.indexOf(id);
    return index < 0 ? PINNED_BOT_IDS.length : index;
  };
  return rows.slice().sort((a, b) => rank(a.id) - rank(b.id) || String(a.name || a.id).localeCompare(String(b.name || b.id)));
}
