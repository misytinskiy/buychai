import type {Locale} from '@/lib/i18n/core';
import version from './versions/2026-12-15.json';
export type LegalKind='offer'|'privacy'|'consent';
export type LegalSection={title:string;paragraphs:string[]};
export type LegalDocument={title:string;intro:string;sections:LegalSection[]};
// Released versions must remain immutable when the next revision is published.
export const legalDocuments:Record<Locale,Record<LegalKind,LegalDocument>>=version;
