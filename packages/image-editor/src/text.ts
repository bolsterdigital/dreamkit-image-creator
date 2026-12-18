/** The card joins white space as well, so line breaks carry no meaning. */
export function oneLine(text: string) {
  return text.trim().replace(/\s+/g, ' ');
}

export function altText(title: string, caption: string) {
  const [first, second] = [oneLine(title), oneLine(caption)];
  if (!first || !second) return first || second;
  return first + (/[.!?…:]$/.test(first) ? ' ' : '. ') + second;
}
