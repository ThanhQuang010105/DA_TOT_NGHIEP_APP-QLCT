import { randomUUID } from 'expo-crypto';
import type { IdGenerator } from '@/core/types';

/** Bộ sinh id thật (PRP-02). Môi trường JS của React Native không có crypto.randomUUID. */
export const uuidGenerator: IdGenerator = { next: () => randomUUID() };
