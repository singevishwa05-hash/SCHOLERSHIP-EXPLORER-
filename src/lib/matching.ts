import {
  EvaluatedScheme,
  RuleCheck,
  ScholarshipScheme,
  StudentProfile,
} from '../types';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateShort(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysLeft(isoDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return 0;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const diffMs = target.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function evaluateScheme(
  scheme: ScholarshipScheme,
  profile: StudentProfile
): EvaluatedScheme {
  const checks: RuleCheck[] = [];

  // 1. Category check
  const categoryPassed = scheme.categories.includes(profile.category);
  checks.push({
    id: 'category',
    label: 'Category',
    requiredText:
      scheme.categories.length === 6
        ? 'All categories'
        : scheme.categories.join(', '),
    studentText: profile.category,
    passed: categoryPassed,
  });

  // 2. Annual income check
  const incomePassed =
    scheme.maxIncomeInr === 0 || profile.annualIncomeInr <= scheme.maxIncomeInr;
  checks.push({
    id: 'income',
    label: 'Annual Income',
    requiredText:
      scheme.maxIncomeInr === 0
        ? 'No upper limit'
        : `Up to ${formatInr(scheme.maxIncomeInr)}`,
    studentText: formatInr(profile.annualIncomeInr),
    passed: incomePassed,
  });

  // 3. Course check
  const coursePassed = scheme.courses.includes(profile.course);
  checks.push({
    id: 'course',
    label: 'Course / Program',
    requiredText: scheme.courses.join(', '),
    studentText: profile.course,
    passed: coursePassed,
  });

  // 4. Region check
  const regionPassed =
    scheme.regions.length === 0 || scheme.regions.includes(profile.region);
  checks.push({
    id: 'region',
    label: 'State / Region',
    requiredText:
      scheme.regions.length === 0 ? 'All India' : scheme.regions.join(', '),
    studentText: profile.region,
    passed: regionPassed,
  });

  // 5. Academic score check
  const marksPassed = profile.percentage >= scheme.minPercentage;
  checks.push({
    id: 'merit',
    label: 'Academic Marks',
    requiredText: `Minimum ${scheme.minPercentage}%`,
    studentText: `${profile.percentage}%`,
    passed: marksPassed,
  });

  // 6. Gender check (only shown as check if restricted)
  if (scheme.gender !== 'All') {
    checks.push({
      id: 'gender',
      label: 'Gender',
      requiredText: `${scheme.gender} applicants`,
      studentText: profile.gender,
      passed: profile.gender === scheme.gender,
    });
  }

  // 7. Special disability check (only when scheme mandates it)
  if (scheme.requiresDisability) {
    checks.push({
      id: 'disability',
      label: 'Benchmark Disability',
      requiredText: 'Required (40% or above)',
      studentText: profile.isDifferentlyAbled ? 'Yes' : 'No',
      passed: profile.isDifferentlyAbled,
    });
  }

  const passedCount = checks.filter((c) => c.passed).length;
  const totalChecks = checks.length;
  const daysLeft = getDaysLeft(scheme.deadline);

  // Determine eligibility status
  let eligibility: EvaluatedScheme['eligibility'] = 'Not Eligible';
  if (passedCount === totalChecks) {
    eligibility = 'Eligible';
  } else if (
    passedCount >= totalChecks - 1 &&
    !scheme.requiresDisability
  ) {
    eligibility = 'Partially Eligible';
  }

  // Ranking score: prioritizes eligibility, then grant value, then urgency
  let score = (passedCount / totalChecks) * 70;
  if (eligibility === 'Eligible') {
    score += 18;
  } else if (eligibility === 'Partially Eligible') {
    score += 6;
  }
  score += Math.min(8, (scheme.annualValueInr / 75000) * 8);
  if (daysLeft >= 0 && daysLeft <= 30) {
    score += 4;
  } else if (daysLeft < 0) {
    score -= 20;
  }

  return {
    scheme,
    checks,
    passedCount,
    totalChecks,
    score: Math.round(Math.max(0, Math.min(100, score))),
    eligibility,
    daysLeft,
  };
}

export function exportSchemesToCsv(schemes: ScholarshipScheme[]): void {
  const headers = [
    'Title',
    'Provider',
    'Source',
    'Type',
    'Amount',
    'Max Income (INR)',
    'Min Marks (%)',
    'Categories',
    'Courses',
    'Deadline',
    'Portal URL',
  ];
  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = schemes.map((s) =>
    [
      s.title,
      s.provider,
      s.source,
      s.type,
      s.amountLabel,
      s.maxIncomeInr || 'No Limit',
      s.minPercentage,
      s.categories.join('; '),
      s.courses.join('; '),
      s.deadline,
      s.portalUrl,
    ]
      .map(escapeCell)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'scholarships_and_welfare_schemes.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
