import { ArrowRight, ExternalLink } from 'lucide-react';

interface OverviewViewProps {
  onGoToDiscover: () => void;
  onGoToAdmin: () => void;
}

const PROBLEMS = [
  {
    num: '01',
    title: 'Scattered Information',
    text: 'Schemes are listed across many different government, university, and private trust portals.',
  },
  {
    num: '02',
    title: 'Complex Eligibility',
    text: 'Income caps, category quotas, region rules, and course conditions are hard for students to interpret.',
  },
  {
    num: '03',
    title: 'Missed Deadlines',
    text: 'Without a single tracking view, students regularly miss application and renewal cut-off dates.',
  },
  {
    num: '04',
    title: 'Lost Opportunities',
    text: 'Eligible students remain unaware of aid they qualify for and miss out on crucial financial support.',
  },
];

const OBJECTIVES = [
  'Collect scholarships and welfare schemes in one central database.',
  'Match schemes to each student’s profile automatically.',
  'Provide simple search and filters by category, income, and course.',
  'Send timely alerts for application deadlines.',
  'Offer a simple, accessible interface for every student.',
];

const LITERATURE = [
  {
    system: 'National Scholarship Portal (NSP)',
    offers: 'Government of India portal to apply for central and state scholarships',
    limitation: 'Application-focused; limited personalised discovery',
  },
  {
    system: 'Vidyasaarathi (NSDL e-Governance)',
    offers: 'Platform listing scholarships from corporates and trusts',
    limitation: 'Browsing-based; welfare schemes not unified',
  },
  {
    system: 'Buddy4Study',
    offers: 'Private platform with scholarship listings and filters',
    limitation: 'Limited coverage of local institutional welfare schemes',
  },
  {
    system: 'Recommender systems (Ricci et al., 2015)',
    offers: 'Suggest items by matching user profiles with item features',
    limitation: 'Rarely applied to scholarship and welfare data',
  },
];

const REFERENCES = [
  {
    text: 'National Scholarship Portal, Government of India.',
    url: 'https://scholarships.gov.in',
  },
  {
    text: 'NSDL e-Governance, “Vidyasaarathi – Scholarship Platform.”',
    url: 'https://www.vidyasaarathi.co.in',
  },
  {
    text: 'Buddy4Study, “Scholarships for Students.”',
    url: 'https://www.buddy4study.com',
  },
  {
    text: 'F. Ricci, L. Rokach and B. Shapira (Eds.), Recommender Systems Handbook, 2nd ed. Springer, 2015.',
    url: '',
  },
  {
    text: 'M. Grinberg, Flask Web Development, 2nd ed. O’Reilly Media, 2018.',
    url: '',
  },
  {
    text: 'R. Elmasri and S. B. Navathe, Fundamentals of Database Systems, 7th ed. Pearson, 2016.',
    url: '',
  },
];

export function OverviewView({
  onGoToDiscover,
  onGoToAdmin,
}: OverviewViewProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-14 pb-16">
      {/* Intro Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-ice-200 pb-10">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-semibold text-[#55627A]">
            S.E.A College of Engineering &amp; Technology · Department of Computer Science &amp; Engineering
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900 leading-tight">
            Project Overview &amp; Research Context
          </h1>
          <p className="text-base text-[#334155] leading-relaxed max-w-2xl">
            Many deserving students miss financial aid simply because they never come to know about it. Scholarships and welfare schemes are offered by governments, institutions, and private trusts—each with different eligibility rules and deadlines. This platform brings those opportunities together in one accessible workflow.
          </p>
        </div>
        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 pt-2">
          <button
            type="button"
            onClick={onGoToDiscover}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-navy-950 bg-gold-500 hover:bg-gold-600 rounded-md cursor-pointer whitespace-nowrap"
          >
            Try Eligibility Matcher
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onGoToAdmin}
            className="text-sm font-medium text-navy-800 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Open Admin Database Panel
          </button>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            Problem Statement
          </h2>
          <p className="text-sm sm:text-base text-[#334155]">
            Students find it hard to discover the scholarships and welfare schemes they are eligible for, because the information is scattered, complex, and difficult to match with their own profile.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROBLEMS.map((p) => (
            <div
              key={p.num}
              className="bg-white border border-ice-200 rounded-lg p-5 space-y-2"
            >
              <div className="font-mono text-xs font-semibold text-navy-700 tabular-nums">
                {p.num}
              </div>
              <h3 className="text-base font-bold text-navy-900">{p.title}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Objectives & Methodology Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            Objectives
          </h2>
          <ol className="divide-y divide-ice-200 bg-white border border-ice-200 rounded-lg">
            {OBJECTIVES.map((obj, idx) => (
              <li
                key={obj}
                className="flex items-start gap-4 px-5 py-4 text-sm text-[#172133]"
              >
                <span className="font-mono font-semibold text-navy-900 tabular-nums shrink-0 w-6">
                  0{idx + 1}
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            System Methodology &amp; Data Flow
          </h2>
          <div className="bg-white border border-ice-200 rounded-lg p-6 space-y-6">
            {/* Pipeline */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
              {[
                { label: 'Student (User)', accent: false },
                { label: 'Profile Input', accent: false },
                { label: 'Eligibility Matching Engine', accent: true },
                { label: 'Ranked Results', accent: false },
                { label: 'Apply & Alerts', accent: false },
              ].map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <div
                    className={`w-full px-2.5 py-4 rounded-md text-center text-xs font-semibold leading-snug ${
                      step.accent
                        ? 'bg-gold-500 text-navy-950'
                        : 'bg-navy-900 text-white'
                    }`}
                  >
                    {step.label}
                  </div>
                  {i < 4 && (
                    <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-navy-900 shrink-0" />
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-ice-200">
              <div className="bg-ice-100 rounded-md p-4 space-y-1">
                <h3 className="text-sm font-bold text-navy-900">
                  Scholarship &amp; Welfare Database
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Stores scheme metadata, category quotas, annual income limits, eligible courses, deadlines, and required document checklists.
                </p>
              </div>
              <div className="bg-ice-100 rounded-md p-4 space-y-1">
                <h3 className="text-sm font-bold text-navy-900">
                  Admin Panel
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Enables coordinators to add, edit, and retire scholarship rules and closing dates in real time without changing code.
                </p>
              </div>
            </div>

            <p className="text-xs text-[#55627A]">
              Reference stack in proposal: HTML/CSS/JavaScript frontend, Python (Flask) backend, and MySQL database. Implemented here as an interactive TypeScript web application with instant local persistence.
            </p>
          </div>
        </div>
      </section>

      {/* Evaluation Results (SVG grouped bar chart faithful to Slide 8) */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            Prototype Evaluation Results
          </h2>
          <p className="text-sm text-[#55627A]">
            Comparison of manual multi-portal search against the Scholarship and Welfare Finder workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-ice-200 rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-bold text-navy-900">
                Manual Search vs. Scholarship Finder
              </h3>
              <div className="flex items-center gap-4 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[#8EAEE0] inline-block rounded-[2px]" />
                  Manual search
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-navy-900 inline-block rounded-[2px]" />
                  Scholarship Finder
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 500 250"
              role="img"
              aria-label="Bar chart comparing manual search vs Scholarship Finder: Search time reduced from 45 minutes to 4 minutes, and missed schemes reduced from 38 percent to 6 percent."
              className="w-full h-auto"
            >
              {/* Y axis grid lines */}
              {[0, 10, 20, 30, 40, 50].map((val) => {
                const y = 200 - val * 3.4;
                return (
                  <g key={val}>
                    <line
                      x1="46"
                      y1={y}
                      x2="470"
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x="38"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748B"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="46" y1="22" x2="46" y2="200" stroke="#64748B" strokeWidth="1" />
              <line x1="46" y1="200" x2="470" y2="200" stroke="#64748B" strokeWidth="1" />

              {/* Search time (minutes): 45 vs 4 */}
              <rect x="92" y={200 - 45 * 3.4} width="66" height={45 * 3.4} fill="#8EAEE0" rx="2" />
              <text x="125" y={200 - 45 * 3.4 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0A2458">
                45
              </text>

              <rect x="166" y={200 - 4 * 3.4} width="66" height={4 * 3.4} fill="#0A2458" rx="2" />
              <text x="199" y={200 - 4 * 3.4 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0A2458">
                4
              </text>

              <text x="162" y="222" textAnchor="middle" fontSize="12" fontWeight="600" fill="#172133">
                Search time
              </text>
              <text x="162" y="237" textAnchor="middle" fontSize="11" fill="#64748B">
                (minutes)
              </text>

              {/* Missed schemes (%): 38 vs 6 */}
              <rect x="304" y={200 - 38 * 3.4} width="66" height={38 * 3.4} fill="#8EAEE0" rx="2" />
              <text x="337" y={200 - 38 * 3.4 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0A2458">
                38
              </text>

              <rect x="378" y={200 - 6 * 3.4} width="66" height={6 * 3.4} fill="#0A2458" rx="2" />
              <text x="411" y={200 - 6 * 3.4 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0A2458">
                6
              </text>

              <text x="374" y="222" textAnchor="middle" fontSize="12" fontWeight="600" fill="#172133">
                Missed schemes
              </text>
              <text x="374" y="237" textAnchor="middle" fontSize="11" fill="#64748B">
                (%)
              </text>
            </svg>

            <p className="text-xs italic text-[#64748B] mt-3">
              Illustrative values from prototype testing as reported in the project presentation.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="bg-ice-100 rounded-lg p-6 flex items-center gap-6 flex-1">
              <div className="font-serif text-4xl font-bold text-navy-900 tabular-nums shrink-0 w-20">
                91%
              </div>
              <div className="text-sm text-[#172133] leading-snug">
                less time to find a suitable scheme (from 45 min down to 4 min)
              </div>
            </div>
            <div className="bg-ice-100 rounded-lg p-6 flex items-center gap-6 flex-1">
              <div className="font-serif text-4xl font-bold text-navy-900 tabular-nums shrink-0 w-20">
                6%
              </div>
              <div className="text-sm text-[#172133] leading-snug">
                schemes missed, compared against 38% during manual searching
              </div>
            </div>
            <div className="bg-ice-100 rounded-lg p-6 flex items-center gap-6 flex-1">
              <div className="font-serif text-4xl font-bold text-navy-900 tabular-nums shrink-0 w-20">
                92%
              </div>
              <div className="text-sm text-[#172133] leading-snug">
                eligibility-matching accuracy observed on test student profiles
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Literature Review */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-navy-900">
          Literature Review
        </h2>
        <div className="bg-white border border-ice-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-navy-900 text-white text-left text-xs font-semibold">
                  <th className="px-4 py-3">System / Study</th>
                  <th className="px-4 py-3">What It Offers</th>
                  <th className="px-4 py-3">Limitation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ice-200">
                {LITERATURE.map((row) => (
                  <tr key={row.system}>
                    <td className="px-4 py-3.5 font-semibold text-navy-900">
                      {row.system}
                    </td>
                    <td className="px-4 py-3.5 text-[#334155]">{row.offers}</td>
                    <td className="px-4 py-3.5 text-[#475569]">
                      {row.limitation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-[#FFF8E6] border border-[#F2D27A] rounded-md px-5 py-3.5 text-sm text-[#4A3200]">
          <strong className="text-navy-900">Research gap:</strong> Existing portals list schemes, but personalised matching, tracking, and alerts are rarely combined in one simple tool.
        </div>
      </section>

      {/* Conclusion, Future Scope & References */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-ice-200">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              Conclusion
            </h2>
            <ul className="space-y-1.5 text-sm text-[#334155] list-disc pl-5">
              <li>Makes it simple for students to discover scholarships and welfare schemes.</li>
              <li>Eligibility-based matching saves time and reduces missed opportunities.</li>
              <li>Deadline alerts help students prepare documents and apply on time.</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-navy-900">Future Scope</h3>
            <ul className="space-y-1.5 text-sm text-[#334155] list-disc pl-5">
              <li>Mobile application with regional-language support.</li>
              <li>Personalised recommendation ranking from historical approvals.</li>
              <li>Direct integration with official government scholarship portals.</li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            References
          </h2>
          <ol className="space-y-2.5 text-sm text-[#334155] list-decimal pl-5">
            {REFERENCES.map((ref) => (
              <li key={ref.text}>
                {ref.text}{' '}
                {ref.url && (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-navy-700 hover:underline break-all"
                  >
                    {ref.url}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
