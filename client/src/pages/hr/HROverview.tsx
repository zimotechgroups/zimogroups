import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { hrApi } from '../../api/hr';
import { HRNav } from './HRNav';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';
import { Button } from '../../components/common/Button';
import { SEO } from '../../components/common/SEO';
import type { HROverviewMetrics } from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';

export const HROverview: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<HROverviewMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const fetchMetrics = async () => {
    setLoading(true);
    setError(null);
    const res = await hrApi.getOverview();
    if (res.success && res.metrics) {
      setMetrics(res.metrics);
    } else {
      setError(res.error || 'Failed to load HR metrics.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    const res = await hrApi.downloadCsvExport();
    if (!res.success) {
      alert(res.error || 'Failed to download CSV export');
    }
    setExporting(false);
  };

  const isViewer = user?.role === 'hr_viewer';

  return (
    <div className="min-h-screen bg-gray-50 pb-16 overflow-x-hidden">
      <SEO title="Networks Admin Dashboard | ZIMO Groups" noIndex={true} />
      <HRNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full min-w-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4 w-full min-w-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              ZIMO Networks &amp; Internships Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Unified student internships, certification courses, and recruitment metrics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {!isViewer && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleExportCsv}
                disabled={exporting}
                data-testid="hr-export-csv-btn"
              >
                {exporting ? 'Generating CSV...' : 'Export Applications (CSV)'}
              </Button>
            )}
            <Link to="/hr/applications">
              <Button variant="primary" size="sm">
                View All Applications &rarr;
              </Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20">
            <LoadingState message="Aggregating recruitment data and position statistics..." />
          </div>
        ) : error ? (
          <div className="py-12">
            <ErrorState title="Unable to Load HR Metrics" message={error} onRetry={fetchMetrics} />
          </div>
        ) : metrics ? (
          <div className="mt-8 space-y-8">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-500">Total Applications</span>
                  <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </span>
                </div>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-gray-900" data-testid="metric-total-apps">
                    {metrics.totalApplicationsCount}
                  </span>
                  <span className="ml-2 text-xs text-gray-500 font-medium">
                    ({metrics.jobApplicationsCount} Jobs / {metrics.internshipApplicationsCount} Interns)
                  </span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-600">Pending Review</span>
                  <span className="p-2 bg-amber-50 text-amber-700 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                </div>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-amber-700" data-testid="metric-pending-review">
                    {metrics.pendingReviewCount}
                  </span>
                  <span className="ml-2 text-xs text-gray-600 font-medium">Require talent evaluation</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-600">Published Jobs</span>
                  <span className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                </div>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-gray-900" data-testid="metric-published-jobs">
                    {metrics.publishedJobsCount}
                  </span>
                  <span className="ml-2 text-xs text-emerald-700 font-semibold">Active Openings</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-600">Published Internships</span>
                  <span className="p-2 bg-purple-50 text-purple-700 rounded-lg">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                    </svg>
                  </span>
                </div>
                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-gray-900" data-testid="metric-published-internships">
                    {metrics.publishedInternshipsCount}
                  </span>
                  <span className="ml-2 text-xs text-purple-700 font-semibold">Live Tracks</span>
                </div>
              </div>
            </div>

            {/* Application Status Distribution */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs">
              <h2 className="text-base font-bold text-gray-900 mb-4">Pipeline Status Breakdown</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {Object.entries(metrics.statusCounts).map(([status, count]) => {
                  let badgeColor = 'bg-gray-100 text-gray-800 border-gray-300';
                  if (status === 'Submitted') badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
                  if (status === 'Under Review') badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
                  if (status === 'Shortlisted') badgeColor = 'bg-indigo-50 text-indigo-700 border-indigo-200';
                  if (status === 'Interview') badgeColor = 'bg-teal-50 text-teal-700 border-teal-200';
                  if (status === 'Selected') badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  if (status === 'Rejected') badgeColor = 'bg-red-50 text-red-700 border-red-200';
                  if (status === 'Withdrawn') badgeColor = 'bg-zinc-50 text-zinc-600 border-zinc-200';

                  return (
                    <div
                      key={status}
                      className={`p-3 rounded-lg border flex flex-col items-center text-center ${badgeColor}`}
                    >
                      <span className="text-xs font-medium uppercase tracking-wide">{status}</span>
                      <span className="text-xl font-bold mt-1">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Applications Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Recent Applications</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Most recent candidate submissions</p>
                </div>
                <Link to="/hr/applications" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                  View All &rarr;
                </Link>
              </div>

              {metrics.recentApplications.length === 0 ? (
                <div className="p-8 text-center text-gray-500 text-sm">
                  No applications received yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                    <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3">Reference ID</th>
                        <th className="px-6 py-3">Candidate</th>
                        <th className="px-6 py-3">Position</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Submitted</th>
                        <th className="px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {metrics.recentApplications.map((app) => (
                        <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono font-medium text-blue-600 text-xs">
                            {app.id}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-gray-900">{app.fullName}</div>
                            <div className="text-xs text-gray-500">{app.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{app.positionTitle}</div>
                            <div className="text-xs text-gray-500">{app.company}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2 py-0.5 text-xs font-bold rounded-full uppercase tracking-wider ${
                                app.type === 'job'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-purple-100 text-purple-800'
                              }`}
                            >
                              {app.type}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2.5 py-1 text-xs font-semibold rounded-md bg-gray-100 text-gray-800">
                              {app.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-500">
                            {new Date(app.submittedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Link to={`/hr/applications/${app.id}`}>
                              <Button variant="ghost" size="sm">
                                Review &rarr;
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

