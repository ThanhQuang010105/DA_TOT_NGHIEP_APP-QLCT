/**
 * Chạy bù giao dịch định kỳ khi mở app / đưa app về foreground (11 §5, REQ-NTF-41, 42).
 * Hai lần gọi chồng nhau được gộp thành một lần chạy; không chặn UI; không ném lỗi.
 */
export const FOREGROUND_INTERVAL_MS = 15 * 60 * 1000;

export interface CatchUpDeps {
  /** Việc cần chạy (thường là `services.runStartupTasks`). */
  run: () => Promise<unknown>;
  today: () => string;
  getLastRunOn: () => Promise<string | null>;
  nowMs: () => number;
}

export function createCatchUp(deps: CatchUpDeps) {
  let running: Promise<void> | null = null;
  let lastAt: number | null = null;

  const runNow = (): Promise<void> => {
    if (running) return running; // gộp lần gọi chồng nhau
    running = (async () => {
      try {
        await deps.run();
      } catch (e) {
        console.warn('Chạy bù lỗi, bỏ qua:', e);
      } finally {
        lastAt = deps.nowMs();
        running = null;
      }
    })();
    return running;
  };

  return {
    runNow,
    /** Gọi khi app chuyển từ nền về foreground: chạy nếu sang ngày mới, hoặc đã quá 15 phút kể từ lần chạy trước. */
    async onForeground(): Promise<void> {
      const sameDay = (await deps.getLastRunOn()) === deps.today();
      const recent = lastAt !== null && deps.nowMs() - lastAt <= FOREGROUND_INTERVAL_MS;
      if (sameDay && recent) return;
      if (sameDay && lastAt === null) return; // vừa khởi động và đã chạy trong ngày: chờ lần sau
      await runNow();
    },
  };
}
