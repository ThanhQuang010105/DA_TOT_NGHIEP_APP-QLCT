import type { Id, IsoDate, IsoTimestamp, Vnd } from '@/core/types';
import type { SqlDb } from '@/infra/sqlDb';
import type { Draft, DraftKind, DraftOrigin, DraftRepo, DraftStatus } from '../types';

interface DraftRow {
  id: string;
  transaction_id: string;
  status: DraftStatus;
  origin: DraftOrigin;
  kind: DraftKind;
  amount: number;
  occurred_on: string;
  wallet_id: string | null;
  category_id: string | null;
  note: string | null;
  transfer_suspected: number;
  transfer_from_wallet_id: string | null;
  transfer_to_wallet_id: string | null;
  low_confidence: number;
  image_uri: string | null;
  created_at: string;
  updated_at: string;
}

const toDraft = (r: DraftRow): Draft => ({
  id: r.id,
  transactionId: r.transaction_id,
  status: r.status,
  origin: r.origin,
  kind: r.kind,
  amount: r.amount as Vnd,
  occurredOn: r.occurred_on as IsoDate,
  walletId: r.wallet_id,
  categoryId: r.category_id,
  note: r.note,
  transfer: r.transfer_suspected
    ? { fromWalletId: r.transfer_from_wallet_id, toWalletId: r.transfer_to_wallet_id }
    : null,
  lowConfidence: r.low_confidence === 1,
  imageUri: r.image_uri,
  createdAt: r.created_at as IsoTimestamp,
  updatedAt: r.updated_at as IsoTimestamp,
});

/** Các cột ghi được, theo đúng thứ tự của `values`. */
const COLUMNS = [
  'transaction_id', 'status', 'origin', 'kind', 'amount', 'occurred_on', 'wallet_id', 'category_id', 'note',
  'transfer_suspected', 'transfer_from_wallet_id', 'transfer_to_wallet_id', 'low_confidence', 'image_uri',
  'created_at', 'updated_at',
] as const;

const values = (d: Draft): unknown[] => [
  d.transactionId, d.status, d.origin, d.kind, d.amount, d.occurredOn, d.walletId, d.categoryId, d.note,
  d.transfer ? 1 : 0, d.transfer?.fromWalletId ?? null, d.transfer?.toWalletId ?? null, d.lowConfidence ? 1 : 0,
  d.imageUri, d.createdAt, d.updatedAt,
];

export function createDraftRepo(db: SqlDb): DraftRepo {
  return {
    async insert(draft) {
      const marks = COLUMNS.map(() => '?').join(', ');
      const r = await db.runAsync(
        `INSERT INTO drafts (id, ${COLUMNS.join(', ')}) VALUES (?, ${marks}) ON CONFLICT (id) DO NOTHING`,
        [draft.id, ...values(draft)],
      );
      return r.changes === 1 ? 'created' : 'duplicate';
    },

    async findById(id: Id) {
      const r = await db.getFirstAsync<DraftRow>('SELECT * FROM drafts WHERE id = ?', [id]);
      return r ? toDraft(r) : null;
    },

    async list(statuses) {
      if (statuses.length === 0) return [];
      const marks = statuses.map(() => '?').join(', ');
      const rows = await db.getAllAsync<DraftRow>(
        `SELECT * FROM drafts WHERE status IN (${marks}) ORDER BY created_at DESC, id DESC`,
        statuses,
      );
      return rows.map(toDraft);
    },

    async save(draft) {
      await db.runAsync(`UPDATE drafts SET ${COLUMNS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, [
        ...values(draft),
        draft.id,
      ]);
    },
  };
}
