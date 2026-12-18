// Báo cho các màn hình đang mở biết dữ liệu vừa đổi để tải lại (REQ-HOME-11). Không dùng polling.
type Listener = () => void;
const listeners = new Set<Listener>();

export function notifyDataChanged(): void {
  for (const l of [...listeners]) l();
}
export function subscribeDataChanged(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
