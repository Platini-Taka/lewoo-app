import { describe, expect, it } from '@jest/globals';

import devEn from '../dev.en.json';
import devFr from '../dev.fr.json';
import en from '../en.json';
import fr from '../fr.json';

type Tree = { [key: string]: string | Tree };

/** Every leaf key ("family.roles.admin") with its text. */
function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const result = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') result.set(path, value);
    else for (const [child, text] of flatten(value, path)) result.set(child, text);
  }
  return result;
}

/** Interpolated variables of a text: "{{name}} a {{count}}" → ["count", "name"]. */
function variables(text: string): string[] {
  return [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1] ?? '').sort();
}

// App texts plus developer-menu texts (loaded in development builds only).
const french = new Map([...flatten(fr), ...flatten(devFr)]);
const english = new Map([...flatten(en), ...flatten(devEn)]);

describe('translations', () => {
  it('fr.json and en.json have exactly the same keys', () => {
    const missingInEnglish = [...french.keys()].filter((key) => !english.has(key));
    const missingInFrench = [...english.keys()].filter((key) => !french.has(key));
    expect({ missingInEnglish, missingInFrench }).toEqual({ missingInEnglish: [], missingInFrench: [] });
  });

  it('developer texts do not reuse app keys (they would override them in development)', () => {
    const overlap = [...flatten(devFr).keys()].filter((key) => flatten(fr).has(key));
    expect(overlap).toEqual([]);
  });

  it('no empty text', () => {
    const empty = [...french, ...english].filter(([, text]) => text.trim() === '').map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it('the same variables in both languages', () => {
    const different = [...french]
      .filter(([key, text]) => english.has(key) && variables(text).join() !== variables(english.get(key) ?? '').join())
      .map(([key]) => key);
    expect(different).toEqual([]);
  });

  it('plural keys come in pairs (_one and _other)', () => {
    const keys = [...french.keys()];
    const orphans = keys.filter((key) => {
      const one = key.match(/^(.*)_one$/);
      const other = key.match(/^(.*)_other$/);
      if (one) return !french.has(`${one[1]}_other`);
      if (other) return !french.has(`${other[1]}_one`);
      return false;
    });
    expect(orphans).toEqual([]);
  });
});
