// شناسه‌های واحدهای ویرایش‌نشده و نخستین قطعهٔ باقی‌مانده را حفظ می‌کند.

import type { TIdentityRow } from './identify.types';
export function identify<T extends TIdentityRow>(
  rows: T[],
  prev: (TIdentityRow & { id: string })[],
  allocate: () => string,
) {
  const ids: string[] = [];
  let i = 0,
    j = rows.length - 1,
    k = prev.length - 1;
  const same = (a: T, b: TIdentityRow) => a.key === b.key && a.text === b.text;
  while (i <= j && i <= k && same(rows[i]!, prev[i]!)) {
    ids[i] = prev[i]!.id;
    i++;
  }
  while (j >= i && k >= i && same(rows[j]!, prev[k]!)) {
    ids[j--] = prev[k--]!.id;
  }
  for (let r = i; r <= j; r++) {
    const current = rows[r]!;
    const match = prev.findIndex((p, index) => index >= i && index <= k && p.key === current.key);
    if (match >= 0) {
      ids[r] = prev[match]!.id;
      i = match + 1;
    }
  }
  return rows.map((row, index) => ({ ...row, id: ids[index] ?? allocate() }));
}
