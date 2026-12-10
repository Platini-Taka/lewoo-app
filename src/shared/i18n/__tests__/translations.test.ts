import { describe, expect, it } from '@jest/globals';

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

const french = flatten(fr);
const english = flatten(en);

describe('translations', () => {
  it('fr.json and en.json have exactly the same keys', () => {
    const missingInEnglish = [...french.keys()].filter((key) => !english.has(key));
    const missingInFrench = [...english.keys()].filter((key) => !french.has(key));
    expect({ missingInEnglish, missingInFrench }).toEqual({ missingInEnglish: [], missingInFrench: [] });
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
