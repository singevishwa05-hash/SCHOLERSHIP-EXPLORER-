import { DEFAULT_PROFILE, INITIAL_SCHEMES } from '../data/schemes';
import { ScholarshipScheme, StudentProfile, TrackedScheme } from '../types';

const KEYS = {
  SCHEMES: 'sswf_schemes_v1',
  PROFILE: 'sswf_profile_v1',
  TRACKED: 'sswf_tracked_v1',
};

export function loadSchemes(): ScholarshipScheme[] {
  try {
    const raw = localStorage.getItem(KEYS.SCHEMES);
    if (!raw) return INITIAL_SCHEMES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_SCHEMES;
  } catch {
    return INITIAL_SCHEMES;
  }
}

export function saveSchemes(schemes: ScholarshipScheme[]): void {
  try {
    localStorage.setItem(KEYS.SCHEMES, JSON.stringify(schemes));
  } catch {
    // ignore storage quota errors
  }
}

export function resetSchemes(): ScholarshipScheme[] {
  try {
    localStorage.removeItem(KEYS.SCHEMES);
  } catch {
    // ignore
  }
  return INITIAL_SCHEMES;
}

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

const DEFAULT_TRACKED: Record<string, TrackedScheme> = {
  'post-matric-central': {
    schemeId: 'post-matric-central',
    saved: true,
    alertEnabled: true,
    reminderDays: 14,
    status: 'Preparing Docs',
    checkedDocs: ['Aadhaar Card & Bank Passbook (seeded)', 'Valid Caste / Community Certificate'],
    notes: '',
    updatedAt: new Date().toISOString(),
  },
  'aicte-pragati-girls': {
    schemeId: 'aicte-pragati-girls',
    saved: true,
    alertEnabled: true,
    reminderDays: 7,
    status: 'Not Started',
    checkedDocs: [],
    notes: '',
    updatedAt: new Date().toISOString(),
  },
  'karnataka-ssp-postmatric': {
    schemeId: 'karnataka-ssp-postmatric',
    saved: true,
    alertEnabled: true,
    reminderDays: 14,
    status: 'Submitted',
    checkedDocs: [
      'SATS / University Registration Number (USN)',
      'RD Number (Caste & Income Certificate)',
      'e-Attestation ID for Hosteller / Day Scholar',
      'Aadhaar Seeded Bank Account',
      'Study Certificate',
    ],
    notes: 'Submitted via SSP portal.',
    updatedAt: new Date().toISOString(),
  },
};

export function loadTracked(): Record<string, TrackedScheme> {
  try {
    const raw = localStorage.getItem(KEYS.TRACKED);
    if (!raw) return DEFAULT_TRACKED;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_TRACKED;
  }
}

export function saveTracked(tracked: Record<string, TrackedScheme>): void {
  try {
    localStorage.setItem(KEYS.TRACKED, JSON.stringify(tracked));
  } catch {
    // ignore
  }
}
