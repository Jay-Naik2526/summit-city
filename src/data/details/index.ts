import { APTITUDE_DETAILS } from './aptitude';
import { CORE_DETAILS } from './core';
import { DESIGN_DETAILS } from './design';
import { SQL_DETAILS } from './sql';
import type { Detail } from './types';

export type { Detail } from './types';

export const DETAILS: Record<string, Detail> = { ...CORE_DETAILS, ...APTITUDE_DETAILS, ...DESIGN_DETAILS, ...SQL_DETAILS };
