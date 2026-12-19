export type Category = 'General' | 'OBC' | 'SC' | 'ST' | 'Minority' | 'EWS';

export type CourseGroup =
  | 'B.E. - CSE'
  | 'B.E. - Other Branches'
  | 'B.Sc / BCA'
  | 'M.Tech / MCA'
  | 'Diploma / Polytechnic';

export type Region =
  | 'Karnataka'
  | 'Maharashtra'
  | 'Tamil Nadu'
  | 'Telangana'
  | 'Kerala'
  | 'Other State';

export type GenderOption = 'All' | 'Female' | 'Male';

export type SchemeSource =
  | 'Government (Central)'
  | 'Government (State)'
  | 'Institution / VTU'
  | 'Private Trust / CSR';

export type SchemeType =
  | 'Scholarship'
  | 'Welfare Aid'
  | 'Fee Waiver'
  | 'Hostel & Food Aid';

export type ApplicationStatus =
  | 'Not Started'
  | 'Preparing Docs'
  | 'Submitted'
  | 'Awarded';

export type ReminderLeadDays = 3 | 7 | 14 | 30;

export interface ScholarshipScheme {
  id: string;
  title: string;
  provider: string;
  portalName: string;
  portalUrl: string;
  source: SchemeSource;
  type: SchemeType;
  amountLabel: string;
  annualValueInr: number;
  deadline: string; // YYYY-MM-DD
  description: string;
  categories: Category[]; // Allowed categories
  maxIncomeInr: number; // 0 means no upper income cap
  courses: CourseGroup[]; // Allowed course groups
  regions: Region[]; // Empty means All India
  minPercentage: number;
  gender: GenderOption;
  requiresDisability?: boolean;
  documents: string[];
  renewalPolicy: string;
}

export interface StudentProfile {
  fullName: string;
  category: Category;
  annualIncomeInr: number;
  course: CourseGroup;
  region: Region;
  gender: Exclude<GenderOption, 'All'>;
  percentage: number;
  isDifferentlyAbled: boolean;
}

export interface TrackedScheme {
  schemeId: string;
  saved: boolean;
  alertEnabled: boolean;
  reminderDays: ReminderLeadDays;
  status: ApplicationStatus;
  checkedDocs: string[];
  notes: string;
  updatedAt: string;
}

export interface RuleCheck {
  id: string;
  label: string;
  requiredText: string;
  studentText: string;
  passed: boolean;
}

export interface EvaluatedScheme {
  scheme: ScholarshipScheme;
  checks: RuleCheck[];
  passedCount: number;
  totalChecks: number;
  score: number; // 0 to 100 ranking score
  eligibility: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  daysLeft: number;
}
