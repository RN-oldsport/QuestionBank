// شکل نشست داخلی و رویدادهای مشاهده‌گر

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Node } from '@tiptap/pm/model';
import type { DecorationSet } from '@tiptap/pm/view';
import type { IAuthoringDocument, IParagraph } from '../../models/document.types';
import type { IUnitSelection } from '../selection/locate.types';
import type { IRow } from './readBlock.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IUnitRow extends IRow {
  id: string;
  createdBy: string;
}
export interface IBlock {
  id: string;
  start: number;
  node: Node;
  rows: IUnitRow[];
  paragraph: IParagraph;
  dir: 'rtl' | 'ltr';
  align: string;
}
export interface ISnapshot {
  doc: Node;
  blocks: IBlock[];
  document: IAuthoringDocument;
}
export interface IUnitEvent {
  seq: number;
  action: string;
  before: string[];
  after: string[];
  head: number;
  reason: string;
}
export interface IEngine extends ISnapshot {
  selection: IUnitSelection;
  events: IUnitEvent[];
  decorations: DecorationSet;
}
