// The tables of the brand catalogue. Every query names the project it serves;
// see brands.ts. Published revisions and uploaded fonts never change.
import type { ColumnType, Generated } from 'kysely';
import type { DraftBrandProfile } from '../../brand/profile.ts';

/** What a manager edits: the published document without its identity. */
export type BrandContent = Pick<DraftBrandProfile, 'name' | 'colors' | 'typography' | 'logo'>;

/** jsonb comes back parsed and goes in as JSON text. */
type Json<T> = ColumnType<T, string, string>;
type Timestamp = ColumnType<Date, Date | undefined, Date>;

export interface Database {
  brand_profiles: {
    id: string;
    project_key: string;
    position: number;
    created_at: Generated<Date>;
    archived_at: ColumnType<Date | null, Date | null | undefined, Date | null>;
  };
  brand_profile_drafts: {
    profile_id: string;
    content: Json<BrandContent>;
    version: number;
    updated_by: string;
    updated_at: Timestamp;
  };
  brand_profile_revisions: {
    profile_id: string;
    revision: number;
    document: Json<DraftBrandProfile>;
    published_by: string;
    published_by_name: string | null;
    published_at: Timestamp;
  };
  brand_logos: {
    id: string;
    project_key: string;
    sha256: string;
    width: number;
    height: number;
    bytes: Buffer;
    license: string;
    uploaded_by: string;
    uploaded_by_name: string | null;
    uploaded_at: Timestamp;
  };
  brand_fonts: {
    id: string;
    project_key: string;
    family: string;
    weight: number;
    format: FontFormat;
    sha256: string;
    bytes: Buffer;
    license: string;
    uploaded_by: string;
    uploaded_by_name: string | null;
    uploaded_at: Timestamp;
  };
}

export type FontFormat = 'woff2' | 'woff' | 'truetype' | 'opentype';
