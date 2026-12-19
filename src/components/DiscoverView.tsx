import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDateShort, formatInr } from '../lib/matching';
import {
  Category,
  CourseGroup,
  EvaluatedScheme,
  Region,
  StudentProfile,
  TrackedScheme,
} from '../types';

interface DiscoverViewProps {
  profile: StudentProfile;
  evaluatedSchemes: EvaluatedScheme[];
  tracked: Record<string, TrackedScheme>;
  onChangeProfile: (next: StudentProfile) => void;
  onResetProfile: () => void;
  onSelectScheme: (evaluated: EvaluatedScheme) => void;
  onToggleSave: (schemeId: string) => void;
  onToggleAlert: (schemeId: string) => void;
  onGoToAlerts: () => void;
  onGoToOverview: () => void;
  matcherRef: React.RefObject<HTMLDivElement | null>;
}

const CATEGORIES: Category[] = ['General', 'OBC', 'SC', 'ST', 'Minority', 'EWS'];
const INCOME_OPTIONS = [
  { label: 'Below ₹1,00,000', value: 100000 },
  { label: 'Below ₹2,50,000', value: 250000 },
  { label: 'Below ₹4,50,000', value: 450000 },
  { label: 'Below ₹8,00,000', value: 800000 },
  { label: 'Below ₹15,00,000', value: 1500000 },
];
const COURSES: CourseGroup[] = [
  'B.E. - CSE',
  'B.E. - Other Branches',
  'B.Sc / BCA',
  'M.Tech / MCA',
  'Diploma / Polytechnic',
];
const REGIONS: Region[] = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Telangana',
  'Kerala',
  'Other State',
];

type ResultTab = 'all' | 'eligible' | 'partial' | 'saved' | 'applied';
type SortBy = 'match' | 'deadline' | 'amount';

export function DiscoverView({
  profile,
  evaluatedSchemes,
  tracked,
  onChangeProfile,
  onResetProfile,
  onSelectScheme,
  onToggleSave,
  onToggleAlert,
  onGoToAlerts,
  onGoToOverview,
  matcherRef,
}: DiscoverViewProps) {
  const [resultTab, setResultTab] = useState<ResultTab>('eligible');
  const [sortBy, setSortBy] = useState<SortBy>('match');
  const [query, setQuery] = useState('');
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  const stats = useMemo(() => {
    const eligible = evaluatedSchemes.filter((e) => e.eligibility === 'Eligible');
    const potentialAid = eligible.reduce(
      (sum, e) => sum + e.scheme.annualValueInr,
      0
    );
    const urgent = eligible.filter((e) => e.daysLeft >= 0 && e.daysLeft <= 30);
    const savedOrAlerted = Object.values(tracked).filter(
      (t) => t.saved || t.alertEnabled
    ).length;
    return {
      eligibleCount: eligible.length,
      potentialAid,
      urgentCount: urgent.length,
      savedCount: savedOrAlerted,
    };
  }, [evaluatedSchemes, tracked]);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = evaluatedSchemes.filter((item) => {
      const tr = tracked[item.scheme.id];
      if (resultTab === 'eligible' && item.eligibility !== 'Eligible') {
        return false;
      }
      if (resultTab === 'partial' && item.eligibility !== 'Partially Eligible') {
        return false;
      }
      if (resultTab === 'saved' && !tr?.saved) return false;
      if (
        resultTab === 'applied' &&
        (!tr || tr.status === 'Not Started')
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.scheme.title} ${item.scheme.provider} ${item.scheme.type} ${item.scheme.source} ${item.scheme.portalName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'deadline') return a.daysLeft - b.daysLeft;
      if (sortBy === 'amount') {
        return b.scheme.annualValueInr - a.scheme.annualValueInr;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.daysLeft - b.daysLeft;
    });
    return list;
  }, [evaluatedSchemes, tracked, resultTab, sortBy, query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResultTab('eligible');
    setMatchFeedback(
      `Matched ${stats.eligibleCount} eligible schemes for ${profile.category} · ${formatInr(profile.annualIncomeInr)} · ${profile.course} (${profile.region}).`
    );
    const resultsEl = document.getElementById('ranked-results');
    resultsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Authoritative Academic Hero */}
      <section className="bg-navy-900 text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-sm text-[#C7D7F5]">
              S.E.A College of Engineering &amp; Technology · Department of Computer Science &amp; Engineering
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] tracking-tight text-white">
              Students Scholarship and Welfare Finder
            </h1>
            <p className="text-base sm:text-lg text-[#DDE7FA] max-w-2xl leading-relaxed">
              Many deserving students miss financial aid because rules and deadlines are scattered across portals. Enter your profile once to discover eligible government, institutional, and private welfare schemes in one place.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                matcherRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Find Your Scholarship
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoToOverview}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#E2E8F0] hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Read Project Overview
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        {/* Student Profile Smart Matcher Form (directly echoes Slide 6 Proposed Solution) */}
        <section
          ref={matcherRef}
          aria-labelledby="matcher-heading"
          className="bg-white border border-ice-200 rounded-lg p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-5 border-b border-ice-200">
            <div>
              <h2
                id="matcher-heading"
                className="font-serif text-xl sm:text-2xl font-bold text-navy-900"
              >
                Find Your Scholarship
              </h2>
              <p className="text-sm text-[#55627A] mt-0.5">
                Your profile filters and ranks every scheme automatically against eligibility rules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                setMatchFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55627A] hover:text-navy-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset profile
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="profile-category"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="profile-category"
                  value={profile.category}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      category: e.target.value as Category,
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-[#C6D2E6] rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-income"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Annual Family Income
                </label>
                <select
                  id="profile-income"
                  value={profile.annualIncomeInr}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      annualIncomeInr: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-[#C6D2E6] rounded-md text-[#172133] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {INCOME_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-course"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Course / Program
                </label>
                <select
                  id="profile-course"
                  value={profile.course}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      course: e.target.value as CourseGroup,
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-[#C6D2E6] rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-region"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  State / Region
                </label>
                <select
                  id="profile-region"
                  value={profile.region}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      region: e.target.value as Region,
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-[#C6D2E6] rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-gender"
                  className="block text-xs font-semibold text-navy-900 mb-1.5"
                >
                  Gender
                </label>
                <select
                  id="profile-gender"
                  value={profile.gender}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      gender: e.target.value as 'Female' | 'Male',
                    })
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-[#C6D2E6] rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="profile-marks"
                    className="text-xs font-semibold text-navy-900"
                  >
                    Previous Exam Percentage
                  </label>
                  <span className="text-xs font-mono font-semibold text-navy-900 tabular-nums">
                    {profile.percentage}%
                  </span>
                </div>
                <input
                  id="profile-marks"
                  type="range"
                  min={40}
                  max={98}
                  value={profile.percentage}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      percentage: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 accent-navy-900 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2.5 text-sm text-[#334155] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={profile.isDifferentlyAbled}
                  onChange={(e) =>
                    onChangeProfile({
                      ...profile,
                      isDifferentlyAbled: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-navy-900 cursor-pointer"
                />
                Include differently-abled welfare schemes (40%+ disability)
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Search Matching Schemes
              </button>
            </div>
          </form>

          {matchFeedback && (
            <p className="mt-4 pt-3 border-t border-ice-200 text-sm text-apply-600 font-medium">
              {matchFeedback}
            </p>
          )}
        </section>

        {/* Full-Width 4-KPI Summary Strip */}
        <section
          aria-label="Match Summary"
          className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-ice-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-ice-200"
        >
          <div className="p-5">
            <div className="text-xs text-[#55627A] mb-1">Eligible Matches</div>
            <div className="font-serif text-3xl font-bold text-navy-900 tabular-nums">
              {stats.eligibleCount}
            </div>
            <div className="text-xs text-[#55627A] mt-1 tabular-nums">
              of {evaluatedSchemes.length} total schemes
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs text-[#55627A] mb-1">Combined Aid Pool</div>
            <div className="font-serif text-3xl font-bold text-navy-900 tabular-nums">
              {formatInr(stats.potentialAid)}
            </div>
            <div className="text-xs text-[#55627A] mt-1">
              estimated annual ceiling
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs text-[#55627A] mb-1">Closing in 30 Days</div>
            <div className="font-serif text-3xl font-bold text-[#B45309] tabular-nums">
              {stats.urgentCount}
            </div>
            <div className="text-xs text-[#55627A] mt-1">
              eligible urgent deadlines
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToAlerts}
            className="p-5 text-left hover:bg-ice-50 transition-colors cursor-pointer"
          >
            <div className="text-xs text-[#55627A] mb-1">Saved &amp; Tracked</div>
            <div className="font-serif text-3xl font-bold text-navy-900 tabular-nums">
              {stats.savedCount}
            </div>
            <div className="text-xs text-navy-700 font-medium mt-1">
              Open deadline alerts →
            </div>
          </button>
        </section>

        {/* Ranked Results Section */}
        <section id="ranked-results" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-navy-900">
                Ranked Results
              </h2>
              <p className="text-sm text-[#55627A] mt-0.5">
                Best-fit scholarships and welfare aid appear first based on your profile criteria, grant value, and deadline urgency.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search schemes or portal"
                  aria-label="Search matched schemes"
                  className="h-9 pl-9 pr-3 w-52 text-sm bg-white border border-ice-200 rounded-md text-[#172133] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                />
              </div>

              <select
                aria-label="Sort results"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="h-9 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                <option value="match">Sort: Best Match</option>
                <option value="deadline">Sort: Deadline Soonest</option>
                <option value="amount">Sort: Highest Award</option>
              </select>
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter ranked schemes"
            className="flex flex-wrap items-center gap-1 p-1 bg-ice-100 rounded-lg w-fit"
          >
            {(
              [
                {
                  id: 'eligible',
                  label: `Eligible (${evaluatedSchemes.filter((e) => e.eligibility === 'Eligible').length})`,
                },
                {
                  id: 'partial',
                  label: `Close Match (${evaluatedSchemes.filter((e) => e.eligibility === 'Partially Eligible').length})`,
                },
                { id: 'all', label: `All (${evaluatedSchemes.length})` },
                {
                  id: 'saved',
                  label: `Saved (${Object.values(tracked).filter((t) => t.saved).length})`,
                },
                {
                  id: 'applied',
                  label: `In Progress (${Object.values(tracked).filter((t) => t.status !== 'Not Started').length})`,
                },
              ] as { id: ResultTab; label: string }[]
            ).map((tab) => {
              const active = resultTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setResultTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-[#55627A] hover:text-navy-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Results List */}
          {filteredResults.length === 0 ? (
            <div className="bg-white border border-ice-200 rounded-lg p-10 text-center space-y-3">
              <p className="text-base font-semibold text-navy-900">
                No schemes match this current filter.
              </p>
              <p className="text-sm text-[#55627A] max-w-md mx-auto">
                Try switching to Close Match or All schemes, or clear your search keyword to see every scholarship in the database.
              </p>
              <div className="pt-1 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResultTab('all');
                    setQuery('');
                  }}
                  className="px-4 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-md cursor-pointer"
                >
                  View All Schemes
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredResults.map((item, idx) => {
                const tr = tracked[item.scheme.id];
                const isSaved = tr?.saved ?? false;
                const isAlerted = tr?.alertEnabled ?? false;
                const unmetRule = item.checks.find((c) => !c.passed);

                return (
                  <article
                    key={item.scheme.id}
                    className="bg-white border border-ice-200 rounded-lg p-5 hover:border-[#B6C5DE] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      {/* Quiet unboxed metadata line */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#55627A]">
                        <span className="font-mono font-semibold text-navy-900 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item.scheme.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.scheme.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.scheme.portalName}</span>
                        {tr?.status && tr.status !== 'Not Started' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-navy-800">
                              Status: {tr.status}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-navy-900 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectScheme(item)}
                          className="text-left hover:underline underline-offset-2 cursor-pointer"
                        >
                          {item.scheme.title}
                        </button>
                      </h3>

                      {/* Key facts & eligibility text */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            item.eligibility === 'Eligible'
                              ? 'text-apply-600'
                              : item.eligibility === 'Partially Eligible'
                                ? 'text-[#B45309]'
                                : 'text-[#B91C1C]'
                          }`}
                        >
                          {item.eligibility === 'Eligible' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 shrink-0" />
                          )}
                          {item.eligibility}
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          |
                        </span>
                        <span className="text-[#334155] font-medium tabular-nums">
                          {item.scheme.amountLabel}
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          |
                        </span>
                        <span
                          className={`tabular-nums ${
                            item.daysLeft <= 14
                              ? 'text-[#B91C1C] font-semibold'
                              : 'text-[#475569]'
                          }`}
                        >
                          Deadline: {formatDateShort(item.scheme.deadline)} (
                          {item.daysLeft < 0
                            ? 'Closed'
                            : `${item.daysLeft}d left`}
                          )
                        </span>
                      </div>

                      <p className="text-xs text-[#64748B] tabular-nums">
                        {item.passedCount}/{item.totalChecks} criteria matched
                        {unmetRule
                          ? ` · Unmet: ${unmetRule.label} (requires ${unmetRule.requiredText})`
                          : ' · Matches every profile rule'}
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleSave(item.scheme.id)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Save scheme'}
                        title={isSaved ? 'Saved' : 'Save'}
                        className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          isSaved
                            ? 'border-navy-900 bg-ice-100 text-navy-900'
                            : 'border-ice-200 bg-white text-[#475569] hover:bg-ice-50'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isSaved ? 'fill-navy-900' : ''
                          }`}
                        />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleAlert(item.scheme.id)}
                        aria-label={isAlerted ? 'Disable alert' : 'Set alert'}
                        title={isAlerted ? 'Deadline alert enabled' : 'Set deadline alert'}
                        className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          isAlerted
                            ? 'border-gold-600 bg-[#FFF8E1] text-[#7A5200]'
                            : 'border-ice-200 bg-white text-[#475569] hover:bg-ice-50'
                        }`}
                      >
                        <Bell className="w-3.5 h-3.5" />
                        {isAlerted ? 'Alert On' : 'Alert'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectScheme(item)}
                        className="inline-flex items-center h-9 px-3.5 text-xs font-semibold rounded-md border border-navy-900 text-navy-900 hover:bg-ice-100 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Details
                      </button>

                      <a
                        href={item.scheme.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-md bg-apply-600 hover:bg-apply-700 text-white transition-colors whitespace-nowrap"
                      >
                        Apply
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
