import {
  Bell,
  BellOff,
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect } from 'react';
import { formatDateShort } from '../lib/matching';
import {
  ApplicationStatus,
  EvaluatedScheme,
  ReminderLeadDays,
  TrackedScheme,
} from '../types';

interface SchemeDrawerProps {
  evaluated: EvaluatedScheme | null;
  tracked: TrackedScheme | undefined;
  onClose: () => void;
  onToggleSave: (schemeId: string) => void;
  onToggleAlert: (schemeId: string) => void;
  onUpdateReminder: (schemeId: string, days: ReminderLeadDays) => void;
  onUpdateStatus: (schemeId: string, status: ApplicationStatus) => void;
  onToggleDoc: (schemeId: string, doc: string) => void;
  onUpdateNotes: (schemeId: string, notes: string) => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Not Started',
  'Preparing Docs',
  'Submitted',
  'Awarded',
];

const LEAD_OPTIONS: ReminderLeadDays[] = [3, 7, 14, 30];

export function SchemeDrawer({
  evaluated,
  tracked,
  onClose,
  onToggleSave,
  onToggleAlert,
  onUpdateReminder,
  onUpdateStatus,
  onToggleDoc,
  onUpdateNotes,
}: SchemeDrawerProps) {
  useEffect(() => {
    if (!evaluated) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [evaluated, onClose]);

  if (!evaluated) return null;

  const { scheme, checks, passedCount, totalChecks, eligibility, daysLeft } =
    evaluated;
  const isSaved = tracked?.saved ?? false;
  const isAlerted = tracked?.alertEnabled ?? false;
  const currentStatus = tracked?.status ?? 'Not Started';
  const currentReminder = tracked?.reminderDays ?? 14;
  const checkedDocs = tracked?.checkedDocs ?? [];
  const docProgress =
    scheme.documents.length > 0
      ? Math.round((checkedDocs.length / scheme.documents.length) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-scheme-title"
    >
      <div
        className="fixed inset-0 bg-[#06183D]/45 transition-opacity"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-2xl bg-white h-full overflow-y-auto flex flex-col border-l border-ice-200">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 bg-white border-b border-ice-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#55627A] mb-1">
              <span>{scheme.source}</span>
              <span aria-hidden="true">·</span>
              <span>{scheme.type}</span>
              <span aria-hidden="true">·</span>
              <span>{scheme.portalName}</span>
            </div>
            <h2
              id="drawer-scheme-title"
              className="font-serif text-xl sm:text-2xl font-bold text-navy-900 leading-snug"
            >
              {scheme.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="w-9 h-9 shrink-0 rounded-md flex items-center justify-center text-[#55627A] hover:text-navy-900 hover:bg-ice-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-8 flex-1">
          {/* Quick key facts row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-ice-200">
            <div>
              <div className="text-xs text-[#55627A] mb-1">Award Value</div>
              <div className="text-sm font-semibold text-navy-900 tabular-nums">
                {scheme.amountLabel}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#55627A] mb-1">Application Deadline</div>
              <div className="text-sm font-semibold text-navy-900 tabular-nums">
                {formatDateShort(scheme.deadline)}
              </div>
              <div
                className={`text-xs mt-0.5 tabular-nums ${
                  daysLeft < 0
                    ? 'text-[#B91C1C] font-medium'
                    : daysLeft <= 14
                      ? 'text-[#B91C1C] font-medium'
                      : daysLeft <= 30
                        ? 'text-[#B45309] font-medium'
                        : 'text-[#55627A]'
                }`}
              >
                {daysLeft < 0
                  ? `Closed ${Math.abs(daysLeft)} days ago`
                  : daysLeft === 0
                    ? 'Closes today'
                    : `${daysLeft} days remaining`}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#55627A] mb-1">Eligibility Match</div>
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  eligibility === 'Eligible'
                    ? 'text-apply-600'
                    : eligibility === 'Partially Eligible'
                      ? 'text-[#B45309]'
                      : 'text-[#B91C1C]'
                }`}
              >
                {eligibility === 'Eligible' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{eligibility}</span>
              </div>
              <div className="text-xs text-[#55627A] tabular-nums mt-0.5">
                {passedCount} of {totalChecks} rules matched
              </div>
            </div>
          </div>

          {/* Description */}
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-navy-900">
              Scheme Summary
            </h3>
            <p className="text-sm leading-relaxed text-[#334155]">
              {scheme.description}
            </p>
            <p className="text-xs text-[#55627A] pt-1">
              Provider: {scheme.provider} · Renewal: {scheme.renewalPolicy}
            </p>
          </section>

          {/* Rule-by-rule Eligibility Matching */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-navy-900">
              Eligibility Check Against Your Profile
            </h3>
            <div className="border border-ice-200 rounded-md overflow-hidden">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-ice-100 text-left text-xs font-semibold text-navy-900">
                    <th className="px-3.5 py-2.5">Criterion</th>
                    <th className="px-3.5 py-2.5">Required</th>
                    <th className="px-3.5 py-2.5">Your Profile</th>
                    <th className="px-3.5 py-2.5 text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ice-200">
                  {checks.map((c) => (
                    <tr key={c.id} className="bg-white">
                      <td className="px-3.5 py-2.5 font-medium text-[#172133]">
                        {c.label}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#475569] tabular-nums">
                        {c.requiredText}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#172133] tabular-nums">
                        {c.studentText}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            c.passed ? 'text-apply-600' : 'text-[#B91C1C]'
                          }`}
                        >
                          {c.passed ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <X className="w-3.5 h-3.5" />
                          )}
                          {c.passed ? 'Met' : 'Not Met'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Documents Checklist */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-navy-900">
                Required Documents Checklist
              </h3>
              <span className="text-xs font-medium text-[#55627A] tabular-nums">
                {checkedDocs.length}/{scheme.documents.length} ready ({docProgress}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-ice-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-navy-900 transition-all duration-200"
                style={{ width: `${docProgress}%` }}
              />
            </div>
            <ul className="space-y-2 pt-1">
              {scheme.documents.map((doc) => {
                const isChecked = checkedDocs.includes(doc);
                return (
                  <li key={doc}>
                    <label className="flex items-start gap-3 p-2.5 rounded-md border border-ice-200 hover:bg-ice-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleDoc(scheme.id, doc)}
                        className="mt-0.5 w-4 h-4 accent-navy-900 shrink-0 cursor-pointer"
                      />
                      <span
                        className={`text-sm ${
                          isChecked
                            ? 'text-[#64748B] line-through'
                            : 'text-[#172133]'
                        }`}
                      >
                        {doc}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Tracking, Deadline Alert & Notes */}
          <section className="space-y-4 pt-4 border-t border-ice-200">
            <h3 className="text-sm font-semibold text-navy-900">
              Application Tracking & Deadline Reminder
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="drawer-status"
                  className="block text-xs font-medium text-[#55627A] mb-1.5"
                >
                  Application Status
                </label>
                <select
                  id="drawer-status"
                  value={currentStatus}
                  onChange={(e) =>
                    onUpdateStatus(scheme.id, e.target.value as ApplicationStatus)
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="drawer-reminder"
                  className="block text-xs font-medium text-[#55627A] mb-1.5"
                >
                  Remind Me Before Deadline
                </label>
                <select
                  id="drawer-reminder"
                  value={currentReminder}
                  onChange={(e) =>
                    onUpdateReminder(
                      scheme.id,
                      Number(e.target.value) as ReminderLeadDays
                    )
                  }
                  disabled={!isAlerted}
                  className="w-full h-10 px-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] disabled:opacity-50 disabled:bg-ice-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
                >
                  {LEAD_OPTIONS.map((days) => (
                    <option key={days} value={days}>
                      {days} days before closing
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="drawer-notes"
                className="block text-xs font-medium text-[#55627A] mb-1.5"
              >
                Personal Notes (e.g. Application ID, Counselor Contact)
              </label>
              <textarea
                id="drawer-notes"
                rows={3}
                value={tracked?.notes ?? ''}
                onChange={(e) => onUpdateNotes(scheme.id, e.target.value)}
                placeholder="Add acknowledgement number, verification date, or missing document notes..."
                className="w-full p-3 text-sm bg-white border border-ice-200 rounded-md text-[#172133] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              />
            </div>
          </section>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="sticky bottom-0 bg-white border-t border-ice-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(scheme.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'border-navy-900 bg-ice-100 text-navy-900'
                  : 'border-ice-200 bg-white text-[#334155] hover:bg-ice-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-navy-900' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => onToggleAlert(scheme.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isAlerted
                  ? 'border-gold-600 bg-[#FFF8E1] text-[#7A5200]'
                  : 'border-ice-200 bg-white text-[#334155] hover:bg-ice-50'
              }`}
            >
              {isAlerted ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              {isAlerted ? 'Alert On' : 'Set Alert'}
            </button>
          </div>

          <a
            href={scheme.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-apply-600 hover:bg-apply-700 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Apply on Official Portal
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </aside>
    </div>
  );
}
