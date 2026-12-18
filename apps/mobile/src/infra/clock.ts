import type { Clock, IsoDate, IsoTimestamp } from '@/core/types';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7, không đổi giờ mùa hè (DEC-05)

/** `nowMs`: số mili giây kể từ epoch (UTC). Tách ra để test được. */
export function createClock(nowMs: () => number): Clock {
  return {
    now: () => new Date(nowMs()).toISOString() as IsoTimestamp,
    today: () => new Date(nowMs() + VN_OFFSET_MS).toISOString().slice(0, 10) as IsoDate,
  };
}

export const systemClock: Clock = createClock(() => Date.now());

export interface DevClock extends Clock {
  /** Đặt "bây giờ" cố định (ISO UTC) cho demo; null để về giờ thật (REQ-SEED-05). */
  setFixedNow(iso: string | null): void;
  fixedNow(): string | null;
}

/** Đồng hồ cho Công cụ dev: bọc đồng hồ thật, cho phép ghim ngày giả. Mọi dịch vụ giữ cùng một đối tượng nên đổi có hiệu lực ngay. */
export function createDevClock(nowMs: () => number): DevClock {
  let fixed: number | null = null;
  const base = createClock(() => fixed ?? nowMs());
  return {
    now: base.now,
    today: base.today,
    setFixedNow(iso) {
      fixed = iso === null ? null : Date.parse(iso);
    },
    fixedNow() {
      return fixed === null ? null : new Date(fixed).toISOString();
    },
  };
}
