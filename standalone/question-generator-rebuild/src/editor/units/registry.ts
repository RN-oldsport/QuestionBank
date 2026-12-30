// نوع‌های قابل ویرایش و نمایش را با اعتبارسنجی مستقل ثبت می‌کند.

import type { IUnitDefinition } from './registry.types';
export function registry<TView>() {
  const entries = new Map<string, IUnitDefinition<unknown, TView>>();
  function register<TValue>(unit: IUnitDefinition<TValue, TView>) {
    if (entries.has(unit.type)) throw Error('Duplicate unit');
    entries.set(unit.type, unit as IUnitDefinition<unknown, TView>);
    return unit;
  }
  function get(type: string, value: unknown) {
    const u = entries.get(type);
    if (!u || !u.validate(value)) throw Error('Invalid unit');
    return u;
  }
  return { get, register };
}
