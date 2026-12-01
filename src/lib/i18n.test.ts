import { describe, expect, it } from 'vitest';
import { DICTIONARY } from './i18n';

describe('i18n dictionary parity', () => {
  it('has identical keys and non-empty strings for English and Hinglish', () => {
    const enKeys = Object.keys(DICTIONARY.en).sort();
    const hinglishKeys = Object.keys(DICTIONARY.hinglish).sort();
    expect(hinglishKeys).toEqual(enKeys);

    for (const key of enKeys) {
      const k = key as keyof typeof DICTIONARY.en;
      expect(DICTIONARY.en[k].trim().length).toBeGreaterThan(0);
      expect(DICTIONARY.hinglish[k].trim().length).toBeGreaterThan(0);
    }
  });
});
