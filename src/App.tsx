/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import { AlertsView } from './components/AlertsView';
import { DatabaseView } from './components/DatabaseView';
import { DiscoverView } from './components/DiscoverView';
import { Header, NavTab } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { SchemeDrawer } from './components/SchemeDrawer';
import { DEFAULT_PROFILE } from './data/schemes';
import { evaluateScheme } from './lib/matching';
import {
  loadProfile,
  loadSchemes,
  loadTracked,
  resetSchemes,
  saveProfile,
  saveSchemes,
  saveTracked,
} from './lib/storage';
import {
  ApplicationStatus,
  EvaluatedScheme,
  ReminderLeadDays,
  ScholarshipScheme,
  StudentProfile,
  TrackedScheme,
} from './types';

function ensureTrackedEntry(
  prev: Record<string, TrackedScheme>,
  schemeId: string
): TrackedScheme {
  return (
    prev[schemeId] ?? {
      schemeId,
      saved: false,
      alertEnabled: false,
      reminderDays: 14,
      status: 'Not Started',
      checkedDocs: [],
      notes: '',
      updatedAt: new Date().toISOString(),
    }
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [schemes, setSchemes] = useState<ScholarshipScheme[]>(() =>
    loadSchemes()
  );
  const [profile, setProfile] = useState<StudentProfile>(() => loadProfile());
  const [tracked, setTracked] = useState<Record<string, TrackedScheme>>(() =>
    loadTracked()
  );
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);
  const matcherRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveSchemes(schemes);
  }, [schemes]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveTracked(tracked);
  }, [tracked]);

  const evaluatedSchemes = useMemo<EvaluatedScheme[]>(() => {
    return schemes.map((scheme) => evaluateScheme(scheme, profile));
  }, [schemes, profile]);

  const selectedEvaluated = useMemo(() => {
    if (!selectedSchemeId) return null;
    return (
      evaluatedSchemes.find((e) => e.scheme.id === selectedSchemeId) ?? null
    );
  }, [evaluatedSchemes, selectedSchemeId]);

  const alertCount = useMemo(() => {
    return evaluatedSchemes.filter((item) => {
      const tr = tracked[item.scheme.id];
      return tr?.alertEnabled && tr.status !== 'Submitted' && tr.status !== 'Awarded';
    }).length;
  }, [evaluatedSchemes, tracked]);

  const handleToggleSave = (schemeId: string) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      return {
        ...prev,
        [schemeId]: {
          ...current,
          saved: !current.saved,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleAlert = (schemeId: string) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      const nextAlert = !current.alertEnabled;
      return {
        ...prev,
        [schemeId]: {
          ...current,
          alertEnabled: nextAlert,
          saved: nextAlert ? true : current.saved,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleUpdateReminder = (schemeId: string, days: ReminderLeadDays) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      return {
        ...prev,
        [schemeId]: {
          ...current,
          reminderDays: days,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleUpdateStatus = (schemeId: string, status: ApplicationStatus) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      return {
        ...prev,
        [schemeId]: {
          ...current,
          status,
          saved: status !== 'Not Started' ? true : current.saved,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleToggleDoc = (schemeId: string, doc: string) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      const exists = current.checkedDocs.includes(doc);
      return {
        ...prev,
        [schemeId]: {
          ...current,
          checkedDocs: exists
            ? current.checkedDocs.filter((d) => d !== doc)
            : [...current.checkedDocs, doc],
          saved: true,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleUpdateNotes = (schemeId: string, notes: string) => {
    setTracked((prev) => {
      const current = ensureTrackedEntry(prev, schemeId);
      return {
        ...prev,
        [schemeId]: {
          ...current,
          notes,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleSaveScheme = (nextScheme: ScholarshipScheme) => {
    setSchemes((prev) => {
      const exists = prev.some((s) => s.id === nextScheme.id);
      if (exists) {
        return prev.map((s) => (s.id === nextScheme.id ? nextScheme : s));
      }
      return [nextScheme, ...prev];
    });
  };

  const handleDeleteScheme = (schemeId: string) => {
    setSchemes((prev) => prev.filter((s) => s.id !== schemeId));
    if (selectedSchemeId === schemeId) {
      setSelectedSchemeId(null);
    }
  };

  const handleResetDefaults = () => {
    setSchemes(resetSchemes());
  };

  const handleOpenMatcher = () => {
    setActiveTab('discover');
    setTimeout(() => {
      matcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ice-50 text-[#172133]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        alertCount={alertCount}
        onOpenMatcher={handleOpenMatcher}
      />

      <main className="flex-1">
        {activeTab === 'discover' && (
          <DiscoverView
            profile={profile}
            evaluatedSchemes={evaluatedSchemes}
            tracked={tracked}
            onChangeProfile={setProfile}
            onResetProfile={() => setProfile(DEFAULT_PROFILE)}
            onSelectScheme={(item) => setSelectedSchemeId(item.scheme.id)}
            onToggleSave={handleToggleSave}
            onToggleAlert={handleToggleAlert}
            onGoToAlerts={() => setActiveTab('alerts')}
            onGoToOverview={() => setActiveTab('overview')}
            matcherRef={matcherRef}
          />
        )}

        {activeTab === 'database' && (
          <DatabaseView
            evaluatedSchemes={evaluatedSchemes}
            tracked={tracked}
            onSelectScheme={(item) => setSelectedSchemeId(item.scheme.id)}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            evaluatedSchemes={evaluatedSchemes}
            tracked={tracked}
            onSelectScheme={(item) => setSelectedSchemeId(item.scheme.id)}
            onToggleAlert={handleToggleAlert}
            onUpdateReminder={handleUpdateReminder}
            onUpdateStatus={handleUpdateStatus}
            onGoToDiscover={() => setActiveTab('discover')}
          />
        )}

        {activeTab === 'overview' && (
          <OverviewView
            onGoToDiscover={() => setActiveTab('discover')}
            onGoToAdmin={() => setActiveTab('admin')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminView
            schemes={schemes}
            onSaveScheme={handleSaveScheme}
            onDeleteScheme={handleDeleteScheme}
            onResetDefaults={handleResetDefaults}
          />
        )}
      </main>

      <footer className="bg-white border-t border-ice-200 mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#55627A]">
          <div>
            <div className="font-semibold text-navy-900">
              Students Scholarship and Welfare Finder
            </div>
            <div className="mt-0.5">
              S.E.A College of Engineering &amp; Technology · Department of Computer Science &amp; Engineering · Affiliated to VTU, Karnataka
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('discover');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('database');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              All Schemes
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('alerts');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Alerts
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      <SchemeDrawer
        evaluated={selectedEvaluated}
        tracked={selectedSchemeId ? tracked[selectedSchemeId] : undefined}
        onClose={() => setSelectedSchemeId(null)}
        onToggleSave={handleToggleSave}
        onToggleAlert={handleToggleAlert}
        onUpdateReminder={handleUpdateReminder}
        onUpdateStatus={handleUpdateStatus}
        onToggleDoc={handleToggleDoc}
        onUpdateNotes={handleUpdateNotes}
      />
    </div>
  );
}
