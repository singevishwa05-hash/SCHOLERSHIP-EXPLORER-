import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDateShort } from '../lib/matching';
import {
  ApplicationStatus,
  EvaluatedScheme,
  ReminderLeadDays,
  TrackedScheme,
} from '../types';

interface AlertsViewProps {
  evaluatedSchemes: EvaluatedScheme[];
  tracked: Record<string, TrackedScheme>;
  onSelectScheme: (item: EvaluatedScheme) => void;
  onToggleAlert: (schemeId: string) => void;
  onUpdateReminder: (schemeId: string, days: ReminderLeadDays) => void;
  onUpdateStatus: (schemeId: string, status: ApplicationStatus) => void;
  onGoToDiscover: () => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Not Started',
  'Preparing Docs',
  'Submitted',
  'Awarded',
];

export function AlertsView({
  evaluatedSchemes,
  tracked,
  onSelectScheme,
  onToggleAlert,
  onUpdateReminder,
  onUpdateStatus,
  onGoToDiscover,
}: AlertsViewProps) {
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const trackedItems = useMemo(() => {
    return evaluatedSchemes
      .filter((item) => {
        const tr = tracked[item.scheme.id];
        return tr && (tr.saved || tr.alertEnabled || tr.status !== 'Not Started');
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [evaluatedSchemes, tracked]);

  const urgentDeadlines = useMemo(() => {
    return trackedItems.filter((item) => {
      const tr = tracked[item.scheme.id];
      return (
        item.daysLeft >= 0 &&
        item.daysLeft <= (tr?.reminderDays ?? 14) &&
        tr?.status !== 'Submitted' &&
        tr?.status !== 'Awarded'
      );
    });
  }, [trackedItems, tracked]);

  const pipelineCounts = useMemo(() => {
    const counts = {
      'Not Started': 0,
      'Preparing Docs': 0,
      Submitted: 0,
      Awarded: 0,
    };
    trackedItems.forEach((item) => {
      const status = tracked[item.scheme.id]?.status ?? 'Not Started';
      counts[status] += 1;
    });
    return counts;
  }, [trackedItems, tracked]);

  const handleEnableBrowserAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNoticeMessage(
        'In-app deadline alerts are active. Your browser does not support desktop push notifications.'
      );
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        const count = urgentDeadlines.length;
        setNoticeMessage(
          `Desktop deadline reminders enabled. ${count > 0 ? `${count} urgent deadline${count > 1 ? 's' : ''} currently inside your alert window.` : 'All tracked deadlines are outside the urgent window.'}`
        );
      } else {
        setNoticeMessage(
          'Desktop notifications were blocked. In-app deadline alerts remain active here.'
        );
      }
    } catch {
      setNoticeMessage(
        'In-app deadline reminders are active on this page.'
      );
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice-200 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy-900">
            Deadline Alerts &amp; Application Tracker
          </h1>
          <p className="text-sm text-[#55627A] mt-1">
            Track upcoming closing dates, adjust reminder windows, and follow each scholarship through submission.
          </p>
        </div>

        <button
          type="button"
          onClick={handleEnableBrowserAlerts}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Bell className="w-4 h-4" />
          Enable Desktop Reminders
        </button>
      </div>

      {noticeMessage && (
        <div className="bg-ice-100 border border-[#C6D2E6] rounded-md px-4 py-3 text-sm text-navy-900 flex items-center justify-between gap-4">
          <span>{noticeMessage}</span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="text-xs font-semibold text-navy-700 hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Application Pipeline KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-ice-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-ice-200">
        {STATUS_OPTIONS.map((status) => (
          <div key={status} className="p-5">
            <div className="text-xs text-[#55627A] mb-1">{status}</div>
            <div className="font-serif text-3xl font-bold text-navy-900 tabular-nums">
              {pipelineCounts[status]}
            </div>
          </div>
        ))}
      </section>

      {/* Active Urgent Alerts */}
      {urgentDeadlines.length > 0 && (
        <section className="bg-[#FFF8E6] border border-[#F2D27A] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#7A5200]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="font-semibold text-base">
              Action Needed: {urgentDeadlines.length} Deadline
              {urgentDeadlines.length > 1 ? 's' : ''} Within Your Reminder Window
            </h2>
          </div>
          <div className="divide-y divide-[#F0DEAA]">
            {urgentDeadlines.map((item) => (
              <div
                key={item.scheme.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectScheme(item)}
                    className="font-semibold text-navy-900 hover:underline cursor-pointer text-left"
                  >
                    {item.scheme.title}
                  </button>
                  <span className="text-[#7A5200] ml-2 tabular-nums">
                    Closes {formatDateShort(item.scheme.deadline)} ({item.daysLeft}d left)
                  </span>
                </div>
                <a
                  href={item.scheme.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-apply-700 hover:underline whitespace-nowrap"
                >
                  Apply now
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 90-Day Deadline Timeline + Full Tracked List */}
      {trackedItems.length === 0 ? (
        <div className="bg-white border border-ice-200 rounded-lg p-12 text-center space-y-3">
          <Clock className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <h2 className="text-lg font-semibold text-navy-900">
            No schemes tracked yet
          </h2>
          <p className="text-sm text-[#55627A] max-w-md mx-auto">
            Save scholarships or turn on deadline alerts from the Discover matcher to keep track of every closing date and document checklist in one place.
          </p>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-md cursor-pointer"
          >
            Browse Matched Schemes
          </button>
        </div>
      ) : (
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy-900">
            Tracked Deadlines ({trackedItems.length})
          </h2>

          <div className="bg-white border border-ice-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-ice-100 text-left text-xs font-semibold text-navy-900 border-b border-ice-200">
                    <th className="px-4 py-3 min-w-[260px]">Scheme</th>
                    <th className="px-4 py-3 whitespace-nowrap">Deadline</th>
                    <th className="px-4 py-3 whitespace-nowrap">Time Remaining</th>
                    <th className="px-4 py-3 whitespace-nowrap">Documents</th>
                    <th className="px-4 py-3 whitespace-nowrap">Reminder Lead</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ice-200">
                  {trackedItems.map((item) => {
                    const tr = tracked[item.scheme.id];
                    const readyDocs = tr?.checkedDocs?.length ?? 0;
                    const totalDocs = item.scheme.documents.length;
                    const ratioPct = Math.max(
                      0,
                      Math.min(100, (Math.max(0, item.daysLeft) / 90) * 100)
                    );
                    const isAlerted = tr?.alertEnabled ?? false;

                    return (
                      <tr
                        key={item.scheme.id}
                        className="hover:bg-ice-50 transition-colors"
                      >
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => onSelectScheme(item)}
                            className="text-left font-semibold text-navy-900 hover:underline underline-offset-2 cursor-pointer"
                          >
                            {item.scheme.title}
                          </button>
                          <div className="text-xs text-[#64748B] mt-0.5">
                            {item.scheme.portalName} · {item.scheme.amountLabel}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-[#172133]">
                          {formatDateShort(item.scheme.deadline)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap min-w-[140px]">
                          <div
                            className={`text-xs font-semibold tabular-nums mb-1 ${
                              item.daysLeft <= 14
                                ? 'text-[#B91C1C]'
                                : item.daysLeft <= 30
                                  ? 'text-[#B45309]'
                                  : 'text-apply-600'
                            }`}
                          >
                            {item.daysLeft < 0
                              ? `Closed ${Math.abs(item.daysLeft)}d ago`
                              : item.daysLeft === 0
                                ? 'Closes today'
                                : `${item.daysLeft} days left`}
                          </div>
                          <div className="w-28 h-1.5 bg-ice-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                item.daysLeft <= 14
                                  ? 'bg-[#B91C1C]'
                                  : item.daysLeft <= 30
                                    ? 'bg-[#D97706]'
                                    : 'bg-apply-600'
                              }`}
                              style={{ width: `${ratioPct}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-xs text-[#334155]">
                          {readyDocs === totalDocs && totalDocs > 0 ? (
                            <span className="inline-flex items-center gap-1 text-apply-600 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {readyDocs}/{totalDocs} Ready
                            </span>
                          ) : (
                            <span>
                              {readyDocs}/{totalDocs} Ready
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <select
                            aria-label={`Reminder lead days for ${item.scheme.title}`}
                            value={tr?.reminderDays ?? 14}
                            disabled={!isAlerted}
                            onChange={(e) =>
                              onUpdateReminder(
                                item.scheme.id,
                                Number(e.target.value) as ReminderLeadDays
                              )
                            }
                            className="h-8 px-2 text-xs bg-white border border-ice-200 rounded-md disabled:opacity-50"
                          >
                            <option value={3}>3 days before</option>
                            <option value={7}>7 days before</option>
                            <option value={14}>14 days before</option>
                            <option value={30}>30 days before</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <select
                            aria-label={`Application status for ${item.scheme.title}`}
                            value={tr?.status ?? 'Not Started'}
                            onChange={(e) =>
                              onUpdateStatus(
                                item.scheme.id,
                                e.target.value as ApplicationStatus
                              )
                            }
                            className="h-8 px-2 text-xs bg-white border border-ice-200 rounded-md font-medium text-navy-900"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleAlert(item.scheme.id)}
                            aria-label={isAlerted ? 'Disable alert' : 'Enable alert'}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                              isAlerted
                                ? 'border-gold-600 bg-[#FFF8E1] text-[#7A5200]'
                                : 'border-ice-200 bg-white text-[#64748B]'
                            }`}
                          >
                            {isAlerted ? (
                              <Bell className="w-3.5 h-3.5" />
                            ) : (
                              <BellOff className="w-3.5 h-3.5" />
                            )}
                            {isAlerted ? 'On' : 'Off'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
