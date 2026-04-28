import { describe, expect, it } from 'vitest';
import { canonicalizeEmail } from './email.js';

describe('canonicalizeEmail', () => {
  it('strips a +tag from a normal email', () => {
    expect(canonicalizeEmail('alice+promos@example.com')).toBe('alice@example.com');
  });

  it('returns the email unchanged when there is no +', () => {
    expect(canonicalizeEmail('bob@example.com')).toBe('bob@example.com');
  });

  it('returns the input unchanged when no @ is present', () => {
    expect(canonicalizeEmail('not-an-email')).toBe('not-an-email');
  });
});
