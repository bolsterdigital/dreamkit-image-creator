// Values a page of this app sends in a hidden field: a version, a revision, a
// profile id. One that does not fit was not sent by these pages, so the answer
// is 400 with a page of its own, before any query sees it.
import { error } from '@sveltejs/kit';
import { wholeNumber } from '../brand/form.ts';
import { isIdentifier } from '../brand/profile.ts';

export function malformed(): never {
  error(400, { message: 'Malformed form', reason: 'form' });
}

export function requireNumber(value: unknown) {
  return wholeNumber(value) ?? malformed();
}

export function requireIdentifier(value: unknown) {
  return typeof value === 'string' && isIdentifier(value) ? value : malformed();
}
