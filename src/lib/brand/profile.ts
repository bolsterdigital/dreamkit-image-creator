// The published profile is the exchange contract. Source connectors and export
// permissions remain server-side so editors can use this type independently.
import { z } from 'zod';

const identifier = z
  .string()
  .regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/)
  .max(80);

/** Whether a value can be a profile or file id: lower case, digits and single dashes. */
export function isIdentifier(value: string) {
  return identifier.safeParse(value).success;
}

const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const assetRef = z.strictObject({
  id: identifier,
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
});
const font = z.strictObject({
  family: z.string().trim().min(1).max(100),
  weight: z.number().int().min(100).max(900),
  face: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('catalog'), key: identifier }),
    z.strictObject({ kind: z.literal('asset'), asset: assetRef }),
  ]),
});
const colorPair = z.strictObject({ background: color, foreground: color });

export const draftBrandProfile = z.strictObject({
  schema: z.literal('dreamkit.brand-profile/draft-1'),
  profileId: identifier,
  revision: z.number().int().positive(),
  name: z.string().trim().min(1).max(120),
  colors: z.strictObject({ primary: colorPair, secondary: colorPair.optional() }),
  typography: z.strictObject({ heading: font, body: font }),
  logo: assetRef.optional(),
});

export type DraftBrandProfile = z.infer<typeof draftBrandProfile>;
