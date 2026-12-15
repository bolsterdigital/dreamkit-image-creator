// Staging registry. Dreamkit Auth read these public identifiers back after
// registration (DKA-87). Only access.ts hands a project to a route.
import atelier from '../../../fixtures/brands/pilot-atelier.json' with { type: 'json' };
import campaign from '../../../fixtures/brands/pilot-atelier-campagne.json' with { type: 'json' };
import collection from '../../../fixtures/brands/pilot-collectie.json' with { type: 'json' };
import { draftBrandProfile, type DraftBrandProfile } from '../brand/profile.ts';

export const zitadelProjectId = '404122826379886595';

export interface Project {
  name: string;
  orgId: string;
  role: string;
  profiles: [DraftBrandProfile, ...DraftBrandProfile[]];
}

export const projects: ReadonlyMap<string, Project> = new Map<string, Project>([
  [
    'pilot-atelier',
    {
      name: 'Proefatelier',
      orgId: '404122824265957379',
      role: 'image-creator:pilot-atelier',
      profiles: [draftBrandProfile.parse(atelier), draftBrandProfile.parse(campaign)],
    },
  ],
  [
    'pilot-collectie',
    {
      name: 'Proefcollectie',
      orgId: '404122824534392835',
      role: 'image-creator:pilot-collectie',
      profiles: [draftBrandProfile.parse(collection)],
    },
  ],
]);
