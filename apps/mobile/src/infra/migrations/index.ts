import type { Migration } from '../migrate';
import { sql0001 } from './0001_init';
import { sql0002 } from './0002_auth_sync';
import { sql0003 } from './0003_receipt_images';
import { sql0004 } from './0004_wallet_delete';
import { sql0005 } from './0005_drafts';

export const MIGRATIONS: readonly Migration[] = [
  { version: 1, name: '0001_init', sql: sql0001 },
  { version: 2, name: '0002_auth_sync', sql: sql0002 },
  { version: 3, name: '0003_receipt_images', sql: sql0003 },
  { version: 4, name: '0004_wallet_delete', sql: sql0004 },
  { version: 5, name: '0005_drafts', sql: sql0005 },
];
