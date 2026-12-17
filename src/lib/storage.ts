import { INITIAL_SAMPLE_NOTES } from '../data/constants';
import {
  LocalUserRecord,
  NoteItem,
  SortMode,
  StoredCredential,
  ThemeMode,
  UserAccount,
} from '../types/note';

const KEYS = {
  NOTES_PREFIX: 'stvn_notes_v1_',
  THEME: 'stvn_theme_v1',
  SORT: 'stvn_sort_v1',
  VIEW_MODE: 'stvn_view_v1',
  ACTIVE_USER: 'stvn_active_user_v1',
  LOCAL_USERS: 'stvn_local_users_v1',
  REMEMBERED_CREDS: 'stvn_remembered_creds_v1',
};

export function getNotesStorageKey(userId?: string | null): string {
  return `${KEYS.NOTES_PREFIX}${userId || 'guest'}`;
}

export function loadNotesForUser(userId?: string | null): NoteItem[] {
  try {
    const key = getNotesStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
    // If signing in for the first time and guest already has notes, migrate guest notes
    if (userId) {
      const guestRaw = localStorage.getItem(getNotesStorageKey(null));
      if (guestRaw) {
        const guestNotes = JSON.parse(guestRaw);
        if (Array.isArray(guestNotes) && guestNotes.length > 0) {
          localStorage.setItem(key, JSON.stringify(guestNotes));
          return guestNotes;
        }
      }
    }
    localStorage.setItem(key, JSON.stringify(INITIAL_SAMPLE_NOTES));
    return INITIAL_SAMPLE_NOTES;
  } catch {
    return INITIAL_SAMPLE_NOTES;
  }
}

export function saveNotesForUser(notes: NoteItem[], userId?: string | null): void {
  try {
    localStorage.setItem(getNotesStorageKey(userId), JSON.stringify(notes));
  } catch (err) {
    console.error('Không thể lưu ghi chú vào LocalStorage:', err);
  }
}

export function loadTheme(): ThemeMode {
  const val = localStorage.getItem(KEYS.THEME);
  if (val === 'light' || val === 'warm' || val === 'dark') {
    return val;
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(KEYS.THEME, theme);
}

export function loadSortMode(): SortMode {
  const val = localStorage.getItem(KEYS.SORT);
  if (
    val === 'custom' ||
    val === 'priority' ||
    val === 'newest' ||
    val === 'reminder' ||
    val === 'title'
  ) {
    return val;
  }
  return 'custom';
}

export function saveSortMode(mode: SortMode): void {
  localStorage.setItem(KEYS.SORT, mode);
}

export function loadViewMode(): 'grid' | 'list' {
  return localStorage.getItem(KEYS.VIEW_MODE) === 'list' ? 'list' : 'grid';
}

export function saveViewMode(mode: 'grid' | 'list'): void {
  localStorage.setItem(KEYS.VIEW_MODE, mode);
}

export function loadActiveUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(KEYS.ACTIVE_USER);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function saveActiveUser(user: UserAccount | null): void {
  if (user) {
    localStorage.setItem(KEYS.ACTIVE_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(KEYS.ACTIVE_USER);
  }
}

export function loadLocalUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.LOCAL_USERS);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

export function registerLocalUser(name: string, email: string, password: string): LocalUserRecord {
  const users = loadLocalUsers();
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.');
  }
  const newUser: LocalUserRecord = {
    id: `local_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(KEYS.LOCAL_USERS, JSON.stringify(users));
  return newUser;
}

export function authenticateLocalUser(email: string, password: string): LocalUserRecord {
  const users = loadLocalUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const match = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!match) {
    throw new Error('Không tìm thấy tài khoản với email này. Bạn có thể đăng ký mới ngay.');
  }
  if (match.password !== password) {
    throw new Error('Mật khẩu chưa chính xác. Vui lòng kiểm tra lại.');
  }
  return match;
}

export function loadRememberedCredentials(): StoredCredential[] {
  try {
    const raw = localStorage.getItem(KEYS.REMEMBERED_CREDS);
    return raw ? (JSON.parse(raw) as StoredCredential[]) : [];
  } catch {
    return [];
  }
}

export function saveRememberedCredential(cred: StoredCredential): void {
  const list = loadRememberedCredentials().filter(
    (c) => c.email.toLowerCase() !== cred.email.toLowerCase()
  );
  list.unshift(cred);
  localStorage.setItem(KEYS.REMEMBERED_CREDS, JSON.stringify(list.slice(0, 6)));
}

export function removeRememberedCredential(email: string): void {
  const list = loadRememberedCredentials().filter(
    (c) => c.email.toLowerCase() !== email.toLowerCase()
  );
  localStorage.setItem(KEYS.REMEMBERED_CREDS, JSON.stringify(list));
}

export function savePublicSnapshot<T>(slot: string, data: T): void {
  try {
    localStorage.setItem(`stvn_pub_snap_${slot}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors for optional snapshots
  }
}

export function loadPublicSnapshot<T>(slot: string): T | null {
  try {
    const raw = localStorage.getItem(`stvn_pub_snap_${slot}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
