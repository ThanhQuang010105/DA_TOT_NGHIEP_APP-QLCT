import type { Migration } from '../migrate';
import { sql0001 } from './0001_init';
import { sql0002 } from './0002_auth_sync';

export const MIGRATIONS: readonly Migration[] = [
  { version: 1, name: '0001_init', sql: sql0001 },
  { version: 2, name: '0002_auth_sync', sql: sql0002 },
];
