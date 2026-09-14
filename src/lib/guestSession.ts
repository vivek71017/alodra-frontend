const STORAGE_KEY = "alodra_guest_session_id";

export function getGuestSessionId(): string {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

export function clearGuestSessionId(): void {
  localStorage.removeItem(STORAGE_KEY);
}
