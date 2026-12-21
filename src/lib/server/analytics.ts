import { productionOrigin } from '#lib/analytics.ts';

export function analyticsEnabled(origin: string) {
  return process.env.IMAGE_CREATOR_ANALYTICS === '1' && origin === productionOrigin;
}
