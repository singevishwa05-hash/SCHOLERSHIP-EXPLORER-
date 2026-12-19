import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDateShort, formatInr } from '../lib/matching';
import {
  Category,
  CourseGroup,
  GenderOption,
  Region,
  ScholarshipScheme,
  SchemeSource,
  SchemeType,
} from '../types';

interface AdminViewProps {
  schemes: ScholarshipScheme[];
  onSaveScheme: (scheme: ScholarshipScheme) => void;
  onDeleteScheme: (schemeId: string) => void;
  onResetDefaults: () => void;
}

const ALL_CATEGORIES: Category[] = [
  'General',
  'OBC',
  'SC',
  'ST',
  'Minority',
  'EWS',
];
const ALL_COURSES: CourseGroup[] = [
  'B.E. - CSE',
  'B.E. - Other Branches',
  'B.Sc / BCA',
  'M.Tech / MCA',
  'Diploma / Polytechnic',
];
const ALL_REGIONS: Region[] = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Telangana',
  'Kerala',
  'Other State',
];
const SOURCES: SchemeSource[] = [
  'Government (Central)',
  'Government (State)',
  'Institution / VTU',
  'Private Trust / CSR',
];
const TYPES: SchemeType[] = [
  'Scholarship',
  'Welfare Aid',
  'Fee Waiver',
  'Hostel & Food Aid',
];

function createEmptyScheme(): ScholarshipScheme {
  const dt = new Date();
  dt.setDate(dt.getDate() + 30);
  const deadline = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  return {
    id: `scheme-${Date.now()}`,
    title: '',
    provider: '',
    portalName: '',
    portalUrl: 'https://scholarships.gov.in',
    source: 'Government (State)',
    type: 'Scholarship',
    amountLabel: '',
    annualValueInr: 25000,
    deadline,
    description: '',
    categories: ['General', 'OBC', 'SC', 'ST', 'Minority', 'EWS'],
    maxIncomeInr: 250000,
    courses: ['B.E. - CSE', 'B.E. - Other Branches'],
    regions: [],
    minPercentage: 55,
    gender: 'All',
    requiresDisability: false,
    documents: [
      'Aadhaar Card & Bank Passbook',
      'Annual Income Certificate',
      'Previous Academic Marks Card',
    ],
    renewalPolicy: 'Renewable annually upon passing exams.',
  };
}

export function AdminView({
  schemes,
  onSaveScheme,
  onDeleteScheme,
  onResetDefaults,
}: AdminViewProps) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<ScholarshipScheme | null>(null);
  const [docsText, setDocsText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return schemes;
    return schemes.filter((s) =>
      `${s.title} ${s.provider} ${s.source} ${s.portalName}`
        .toLowerCase()
        .includes(q)
    );
  }, [schemes, query]);

  const openCreate = () => {
    const blank = createEmptyScheme();
    setEditing(blank);
    setDocsText(blank.documents.join('\n'));
    setFormError(null);
  };

  const openEdit = (scheme: ScholarshipScheme) => {
    setEditing({ ...scheme });
    setDocsText(scheme.documents.join('\n'));
    setFormError(null);
  };

  const handleToggleArrayItem = <T extends string>(
    list: T[],
    item: T
  ): T[] => {
    return list.includes(item)
      ? list.filter((x) => x !== item)
      : [...list, item];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      setFormError('Please enter a scheme title.');
      return;
    }
    if (!editing.provider.trim()) {
      setFormError('Please enter the provider or department name.');
      return;
    }
    if (editing.categories.length === 0) {
      setFormError('Select at least one eligible category.');
      return;
    }
    if (editing.courses.length === 0) {
      setFormError('Select at least one eligible course.');
      return;
    }
    const cleanDocs = docsText
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean);

    onSaveScheme({
      ...editing,
      title: editing.title.trim(),
      provider: editing.provider.trim(),
      portalName: editing.portalName.trim() || editing.provider.trim(),
      portalUrl: editing.portalUrl.trim() || 'https://scholarships.gov.in',
      amountLabel:
        editing.amountLabel.trim() || `${formatInr(editing.annualValueInr)} / year`,
      documents:
        cleanDocs.length > 0
          ? cleanDocs
          : ['Aadhaar Card & Bank Passbook', 'College Bonafide Certificate'],
    });
    setEditing(null);
    setFormError(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice-200 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy-900">
            Admin Panel
          </h1>
          <p className="text-sm text-[#55627A] mt-1">
            Add, update, or remove scholarships, eligibility rules, and application deadlines. Changes reflect immediately in the student matcher.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {confirmReset ? (
            <div className="flex items-center gap-2 bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 rounded-md">
              <span className="text-xs font-medium text-[#991B1B]">
                Restore defaults?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-[#475569] hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-[#475569] bg-white border border-ice-200 hover:bg-ice-50 rounded-md cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Seed Data
            </button>
          )}

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 h-9 px-4 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Scheme
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter schemes by name or provider"
            aria-label="Filter admin schemes"
            className="h-9 pl-9 pr-3 w-72 max-w-full text-sm bg-white border border-ice-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
          />
        </div>
        <span className="text-xs text-[#55627A] tabular-nums">
          Showing {filtered.length} of {schemes.length} records
        </span>
      </div>

      {/* Management Table */}
      <div className="bg-white border border-ice-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-navy-900 text-white text-left text-xs font-semibold">
                <th className="px-4 py-3 min-w-[260px]">Scheme Title</th>
                <th className="px-4 py-3 whitespace-nowrap">Categories</th>
                <th className="px-4 py-3 whitespace-nowrap">Income Cap</th>
                <th className="px-4 py-3 whitespace-nowrap">Min Marks</th>
                <th className="px-4 py-3 whitespace-nowrap">Deadline</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ice-200">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-ice-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-navy-900">{s.title}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {s.provider} · {s.type}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#334155] whitespace-nowrap">
                    {s.categories.length === 6
                      ? 'All categories'
                      : s.categories.join(', ')}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#334155] whitespace-nowrap tabular-nums">
                    {s.maxIncomeInr === 0 ? 'No limit' : formatInr(s.maxIncomeInr)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#334155] whitespace-nowrap tabular-nums">
                    {s.minPercentage}%
                  </td>
                  <td className="px-4 py-3 text-xs text-[#334155] whitespace-nowrap tabular-nums">
                    {formatDateShort(s.deadline)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {confirmDeleteId === s.id ? (
                      <div className="inline-flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteScheme(s.id);
                            setConfirmDeleteId(null);
                          }}
                          className="font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[#64748B] hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          aria-label={`Edit ${s.title}`}
                          className="p-1.5 rounded-md border border-ice-200 text-navy-900 hover:bg-ice-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(s.id)}
                          aria-label={`Delete ${s.title}`}
                          className="p-1.5 rounded-md border border-ice-200 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          <div
            className="fixed inset-0 bg-[#06183D]/50"
            onClick={() => setEditing(null)}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white rounded-lg border border-ice-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-ice-200 flex items-center justify-between gap-4">
              <h2
                id="admin-modal-title"
                className="font-serif text-xl font-bold text-navy-900"
              >
                {schemes.some((s) => s.id === editing.id)
                  ? 'Edit Scholarship Scheme'
                  : 'Add New Scholarship Scheme'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[#55627A] hover:bg-ice-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
            >
              {formError && (
                <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm px-4 py-2.5 rounded-md">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Scheme Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="e.g. Post-Matric Engineering Scholarship"
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Provider / Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.provider}
                    onChange={(e) =>
                      setEditing({ ...editing, provider: e.target.value })
                    }
                    placeholder="e.g. Dept. of Higher Education"
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Portal Name
                  </label>
                  <input
                    type="text"
                    value={editing.portalName}
                    onChange={(e) =>
                      setEditing({ ...editing, portalName: e.target.value })
                    }
                    placeholder="e.g. National Scholarship Portal (NSP)"
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Source
                  </label>
                  <select
                    value={editing.source}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        source: e.target.value as SchemeSource,
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md bg-white"
                  >
                    {SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Type
                  </label>
                  <select
                    value={editing.type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        type: e.target.value as SchemeType,
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md bg-white"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Award Label (display text)
                  </label>
                  <input
                    type="text"
                    value={editing.amountLabel}
                    onChange={(e) =>
                      setEditing({ ...editing, amountLabel: e.target.value })
                    }
                    placeholder="e.g. ₹30,000 / year"
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Numeric Annual Value (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.annualValueInr}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        annualValueInr: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Max Annual Income (0 = no limit)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={editing.maxIncomeInr}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxIncomeInr: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={editing.deadline}
                    onChange={(e) =>
                      setEditing({ ...editing, deadline: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Minimum Percentage (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editing.minPercentage}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minPercentage: Number(e.target.value),
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Gender Eligibility
                  </label>
                  <select
                    value={editing.gender}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        gender: e.target.value as GenderOption,
                      })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md bg-white"
                  >
                    <option value="All">All</option>
                    <option value="Female">Female Only</option>
                    <option value="Male">Male Only</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Official Portal URL
                  </label>
                  <input
                    type="url"
                    value={editing.portalUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, portalUrl: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                    className="w-full p-3 text-sm border border-ice-200 rounded-md"
                  />
                </div>
              </div>

              {/* Categories checkboxes */}
              <div>
                <div className="text-xs font-semibold text-navy-900 mb-2">
                  Eligible Categories *
                </div>
                <div className="flex flex-wrap gap-3">
                  {ALL_CATEGORIES.map((cat) => (
                    <label
                      key={cat}
                      className="inline-flex items-center gap-1.5 text-sm text-[#334155] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editing.categories.includes(cat)}
                        onChange={() =>
                          setEditing({
                            ...editing,
                            categories: handleToggleArrayItem(
                              editing.categories,
                              cat
                            ),
                          })
                        }
                        className="accent-navy-900"
                      />
                      {cat}
                    </label>
                  ))}
                </div>
              </div>

              {/* Courses checkboxes */}
              <div>
                <div className="text-xs font-semibold text-navy-900 mb-2">
                  Eligible Courses *
                </div>
                <div className="flex flex-wrap gap-3">
                  {ALL_COURSES.map((course) => (
                    <label
                      key={course}
                      className="inline-flex items-center gap-1.5 text-sm text-[#334155] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editing.courses.includes(course)}
                        onChange={() =>
                          setEditing({
                            ...editing,
                            courses: handleToggleArrayItem(
                              editing.courses,
                              course
                            ),
                          })
                        }
                        className="accent-navy-900"
                      />
                      {course}
                    </label>
                  ))}
                </div>
              </div>

              {/* Regions checkboxes */}
              <div>
                <div className="text-xs font-semibold text-navy-900 mb-1">
                  Eligible States (leave all unchecked for All India)
                </div>
                <div className="flex flex-wrap gap-3 mt-1.5">
                  {ALL_REGIONS.map((region) => (
                    <label
                      key={region}
                      className="inline-flex items-center gap-1.5 text-sm text-[#334155] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={editing.regions.includes(region)}
                        onChange={() =>
                          setEditing({
                            ...editing,
                            regions: handleToggleArrayItem(
                              editing.regions,
                              region
                            ),
                          })
                        }
                        className="accent-navy-900"
                      />
                      {region}
                    </label>
                  ))}
                </div>
              </div>

              {/* Required documents */}
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Required Documents (one per line)
                </label>
                <textarea
                  rows={3}
                  value={docsText}
                  onChange={(e) => setDocsText(e.target.value)}
                  className="w-full p-3 text-sm border border-ice-200 rounded-md"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-ice-200">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-navy-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-md cursor-pointer"
                >
                  Save Scheme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
