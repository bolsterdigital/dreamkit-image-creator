// JSON.parse keeps the last of two equal keys without a word. Configuration that
// decides access must not hide a second entry, so this reader refuses it.

/** Parses JSON and throws when an object repeats a key. */
export function parseStrictJson(text: string): unknown {
  const value: unknown = JSON.parse(text);
  const objects: { keys: Set<string>; expectKey: boolean }[] = [];
  const containers: ('object' | 'array')[] = [];
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      let end = i + 1;
      while (text[end] !== '"') end += text[end] === '\\' ? 2 : 1;
      const top = objects.at(-1);
      if (containers.at(-1) === 'object' && top?.expectKey) {
        const key = JSON.parse(text.slice(i, end + 1)) as string;
        if (top.keys.has(key)) throw new SyntaxError(`duplicate key "${key}"`);
        // Validators drop this key without a word, so it could hide an entry too.
        if (key === '__proto__') throw new SyntaxError('reserved key "__proto__"');
        top.keys.add(key);
        top.expectKey = false;
      }
      i = end;
    } else if (char === '{') {
      containers.push('object');
      objects.push({ keys: new Set(), expectKey: true });
    } else if (char === '[') containers.push('array');
    else if (char === '}') {
      containers.pop();
      objects.pop();
    } else if (char === ']') containers.pop();
    else if (char === ',' && containers.at(-1) === 'object') objects.at(-1)!.expectKey = true;
  }
  return value;
}
