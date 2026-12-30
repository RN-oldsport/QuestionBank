// موقعیت انتخاب منطقی برای مشاهده و بازیابی نشست

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IUnitSelection {
  enteredFrom: 'start' | 'end' | null;
  index: number;
  anchorIndex: number;
  anchor: number;
  head: number;
  state: 'Range' | 'Boundary' | 'Pending' | 'Editing' | 'Empty';
  selected: string[];
  activeId: string | null;
  targetId: string | null;
  previousId: string | null;
  nextId: string | null;
  local: number | null;
}
