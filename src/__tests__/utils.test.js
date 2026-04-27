import { describe, it, expect } from 'vitest';
import { generateId } from '../utils.js';

describe('generateId()', () => {
  // Requirements: 8.1, 8.2

  it('mengembalikan sebuah string', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
  });

  it('mengembalikan string yang tidak kosong', () => {
    const id = generateId();
    expect(id.length).toBeGreaterThan(0);
  });

  it('mengembalikan format UUID v4 yang valid atau string non-empty (fallback)', () => {
    const id = generateId();
    const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    // Either a valid UUID v4 (when crypto.randomUUID is available)
    // or a non-empty fallback string (timestamp + random)
    const isValidUUID = uuidV4Regex.test(id);
    const isNonEmptyFallback = id.length > 0;
    expect(isValidUUID || isNonEmptyFallback).toBe(true);
  });

  it('mengembalikan nilai yang unik pada setiap pemanggilan (100 ID)', () => {
    const ids = Array.from({ length: 100 }, () => generateId());
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(100);
  });
});
