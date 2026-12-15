import type { AppData } from '../types';
import { emptyData, parseStoredData } from './schema';

const KEY = 'leitner-box:v1';

export interface LoadResult {
  data: AppData;
  warning: string | null;
}

export function loadData(): LoadResult {
  let text: string | null;
  try {
    text = window.localStorage.getItem(KEY);
  } catch {
    return { data: emptyData(), warning: 'دسترسی به LocalStorage ممکن نیست؛ داده‌ها ذخیره نخواهند شد.' };
  }
  if (text === null) return { data: emptyData(), warning: null };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { data: emptyData(), warning: 'داده ذخیره‌شده خراب بود و نادیده گرفته شد.' };
  }
  const { data, problems } = parseStoredData(raw);
  return {
    data,
    warning: problems > 0 ? `${problems.toLocaleString('fa-IR')} مورد نامعتبر در داده ذخیره‌شده حذف یا اصلاح شد.` : null,
  };
}

export function saveData(data: AppData): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
