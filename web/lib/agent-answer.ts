import type { AssistantAnswer, Citation } from '@/lib/server/assistant';
import type { PassbookRow } from '@/lib/types';

/** The agent's POST /ask body (agent/ledger_agent/api.py, AskResponse). */
export interface AgentBody {
  answer: string;
  verified?: boolean;
  citations?: Array<{ type: string; id: string }>;
  /** Cited transactions' notes, read from the ledger by the agent's code, never written by the model. */
  notes?: Array<{ transaction_id: string; text: string }>;
}

/** Who a note is attributed to when the person's own passbook cannot tell. */
export const UNKNOWN_SENDER = 'the sender';

/**
 * Who wrote a transaction's note, from the person's own passbook row for it (never from the model).
 * A note is written by whoever sent the money: "you" when it left one of your accounts, or when the
 * other side is also yours (a move between your own accounts); otherwise the other side's name as the
 * passbook shows it. No row, or no person on the other side: "the sender".
 */
export function noteSender(row: Pick<PassbookRow, 'amountPaise' | 'counterparty'> | undefined): string {
  if (!row) return UNKNOWN_SENDER;
  if (row.counterparty?.isMine || BigInt(row.amountPaise) < 0n) return 'you';
  const name = row.counterparty?.name.trim();
  return name ? name : UNKNOWN_SENDER;
}

/**
 * The agent's answer as the chat shows it: numbered sources, and on a cited transaction its note,
 * in full, as quoted text attributed to whoever wrote it (`senders`, by transaction id, from the
 * person's passbook; anything missing is "the sender"). The chat renders it as text, so nothing in
 * it can become markup. The model never has to repeat a note, and the agent refuses an answer that
 * copies a long one.
 */
export function fromAgentBody(body: AgentBody, senders: ReadonlyMap<string, string> = new Map()): AssistantAnswer {
  const notes = new Map((body.notes ?? []).map((n) => [n.transaction_id.toLowerCase(), n.text]));
  const from = new Map([...senders].map(([id, sender]) => [id.toLowerCase(), sender]));
  const citations: Citation[] = (body.citations ?? []).map((c, i) => {
    const id = c.id.toLowerCase();
    const text = c.type === 'transaction' ? notes.get(id) : undefined;
    return {
      n: i + 1,
      kind: c.type === 'policy' ? 'policy' : 'transaction',
      title: c.type === 'policy' ? `Policy section ${c.id}` : `Transaction ${c.id.slice(0, 8)}…`,
      lines: [`id ${c.id}`],
      ...(text === undefined ? {} : { quote: { from: from.get(id) ?? UNKNOWN_SENDER, text } }),
    };
  });
  const markers = citations.map((c) => `[${c.n}]`).join(' ');
  return { mode: 'agent', answer: markers ? `${body.answer} ${markers}` : body.answer, verified: body.verified ?? false, citations, steps: null };
}
