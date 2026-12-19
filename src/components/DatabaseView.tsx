import {
  Bookmark,
  Download,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  exportSchemesToCsv,
  formatDateShort,
  formatInr,
} from '../lib/matching';
import {
  EvaluatedScheme,
  SchemeSource,
  SchemeType,
  TrackedScheme,
} from '../types';

interface DatabaseViewProps {
  evaluatedSchemes: EvaluatedScheme[];
  tracked: Record<string, TrackedScheme>;
  onSelectScheme: (item: EvaluatedScheme) => void;
  onToggleSave: (schemeId: string) => void;
}

const SOURCES: ('All' | SchemeSource)[] = [
  'All',
  'Government (Central)',
  'Government (State)',
  'Institution / VTU',
  'Private Trust / CSR',
];

const TYPES: ('All' | SchemeType)[] = [
  'All',
  'Scholarship',
  'Welfare Aid',
  'Fee Waiver',
  'Hostel & Food Aid',
];

export function DatabaseView({
  evaluatedSchemes,
  tracked,
  onSelectScheme,
  onToggleSave,
}: DatabaseViewProps) {
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | SchemeSource>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | SchemeType>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'soon'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluatedSchemes
      .filter((item) => {
        if (sourceFilter !== 'All' && item.scheme.source !== sourceFilter) {
          return false;
        }
        if (typeFilter !== 'All' && item.scheme.type !== typeFilter) {
          return false;
        }
        if (statusFilter === 'open' && item.daysLeft < 0) return false;
        if (statusFilter === 'soon' && (item.daysLeft < 0 || item.daysLeft > 30)) {
          return false;
        }
        if (q) {
          const hay = `${item.scheme.title} ${item.scheme.provider} ${item.scheme.portalName} ${item.scheme.categories.join(' ')} ${item.scheme.courses.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [evaluatedSchemes, query, sourceFilter, typeFilter, statusFilter]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice-200 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy-900">
            Central Scholarship &amp; Welfare Database
          </h1>
          <p className="text-sm text-[#55627A] mt-1">
            Browse all {evaluatedSchemes.length} verified central, state, institutional, and private trust schemes in one structured directory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportSchemesToCsv(filtered.map((f) => f.scheme))}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-navy-900 bg-white border border-navy-900 hover:bg-ice-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Export CSV ({filtered.length})
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white border border-ice-200 rounded-lg p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, portal, category"
            aria-label="Search database"
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
          />
        </div>

        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as 'All' | SchemeSource)}
          className="w-full h-10 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
        >
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'Source: All' : s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by scheme type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'All' | SchemeType)}
          className="w-full h-10 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
        >
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'Type: All' : t}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by deadline window"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'open' | 'soon')
          }
          className="w-full h-10 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
        >
          <option value="all">Deadline: All</option>
          <option value="open">Open Now</option>
          <option value="soon">Closing Within 30 Days</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-ice-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-navy-900 text-white text-left text-xs font-semibold">
                <th className="px-4 py-3 min-w-[260px]">Scheme / Portal</th>
                <th className="px-4 py-3 whitespace-nowrap">Source</th>
                <th className="px-4 py-3 whitespace-nowrap">Income Cap</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Est. Award / Yr</th>
                <th className="px-4 py-3 whitespace-nowrap">Profile Match</th>
                <th className="px-4 py-3 whitespace-nowrap">Deadline</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ice-200">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[#55627A]"
                  >
                    No schemes match your selected filters. Try resetting your search query or source filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isSaved = tracked[item.scheme.id]?.saved ?? false;
                  return (
                    <tr
                      key={item.scheme.id}
                      className="hover:bg-ice-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onSelectScheme(item)}
                          className="text-left font-semibold text-navy-900 hover:underline underline-offset-2 cursor-pointer"
                        >
                          {item.scheme.title}
                        </button>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          {item.scheme.portalName} · {item.scheme.type}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#334155] whitespace-nowrap">
                        {item.scheme.source}
                      </td>
                      <td className="px-4 py-3 text-[#334155] whitespace-nowrap tabular-nums">
                        {item.scheme.maxIncomeInr === 0
                          ? 'No limit'
                          : formatInr(item.scheme.maxIncomeInr)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-navy-900 whitespace-nowrap tabular-nums">
                        {formatInr(item.scheme.annualValueInr)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            item.eligibility === 'Eligible'
                              ? 'text-apply-600'
                              : item.eligibility === 'Partially Eligible'
                                ? 'text-[#B45309]'
                                : 'text-[#64748B]'
                          }`}
                        >
                          {item.eligibility}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        <div className="text-[#172133]">
                          {formatDateShort(item.scheme.deadline)}
                        </div>
                        <div
                          className={`text-xs ${
                            item.daysLeft <= 14
                              ? 'text-[#B91C1C] font-medium'
                              : 'text-[#64748B]'
                          }`}
                        >
                          {item.daysLeft < 0
                            ? 'Closed'
                            : `${item.daysLeft} days left`}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleSave(item.scheme.id)}
                            aria-label={isSaved ? 'Remove bookmark' : 'Save scheme'}
                            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                              isSaved
                                ? 'border-navy-900 bg-ice-100 text-navy-900'
                                : 'border-ice-200 text-[#64748B] hover:text-navy-900'
                            }`}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${
                                isSaved ? 'fill-navy-900' : ''
                              }`}
                            />
                          </button>
                          <a
                            href={item.scheme.portalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Apply for ${item.scheme.title}`}
                            className="p-1.5 rounded-md border border-ice-200 text-apply-600 hover:bg-[#ECFDF5] transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
