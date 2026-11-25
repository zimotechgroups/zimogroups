import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { hrApi } from '../../api/hr';
import { HRNav } from './HRNav';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { SEO } from '../../components/common/SEO';
import type { HRUnifiedApplication } from '../../../../shared/types';
import { HR_APPLICATION_STATUSES } from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';

export const HRApplications: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<HRUnifiedApplication[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);

  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);

    const res = await hrApi.getApplications({
      type: typeFilter,
      status: statusFilter,
      search: searchQuery,
      page,
      limit,
    });

    if (res.success && res.applications) {
      setApplications(res.applications);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } else {
      setError(res.error || 'Failed to retrieve candidate applications.');
    }
    setLoading(false);
  }, [typeFilter, statusFilter, searchQuery, page, limit]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleExportCsv = async () => {
    setExporting(true);
    const res = await hrApi.downloadCsvExport({
      type: typeFilter !== 'all' ? typeFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
    });
    if (!res.success) {
      alert(res.error || 'Failed to download recruitment CSV.');
    }
    setExporting(false);
  };

  const isViewer = user?.role === 'hr_viewer';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Under Review':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Shortlisted':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Interview':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Selected':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Withdrawn':
        return 'bg-zinc-100 text-zinc-600 border-zinc-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <SEO title="Student Applications Review | ZIMO Networks Admin" noIndex={true} />
      <HRNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Candidate Applications
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Total Candidates Registered: <span className="font-semibold text-gray-800">{total}</span>
            </p>
          </div>
          {!isViewer && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportCsv}
              disabled={exporting}
              data-testid="applications-export-csv-btn"
            >
              {exporting ? 'Exporting...' : 'Export Filtered CSV'}
            </Button>
          )}
        </div>

        {/* Filters and Search Bar */}
        <div className="mt-6 bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label htmlFor="hr-search" className="block text-xs font-semibold text-gray-700 mb-1">
                Search Candidate / Position / Skill
              </label>
              <input
                id="hr-search"
                type="text"
                placeholder="Search by name, email, ref ID, or skill..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Type Filter */}
            <div>
              <label htmlFor="hr-type-filter" className="block text-xs font-semibold text-gray-700 mb-1">
                Application Type
              </label>
              <select
                id="hr-type-filter"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Types (Jobs & Internships)</option>
                <option value="job">Job Openings</option>
                <option value="internship">Internships</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="hr-status-filter" className="block text-xs font-semibold text-gray-700 mb-1">
                Review Status
              </label>
              <select
                id="hr-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Pipeline Statuses</option>
                {HR_APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="mt-6">
          {loading ? (
            <div className="py-20 bg-white rounded-xl border border-gray-200">
              <LoadingState message="Loading candidate applications..." />
            </div>
          ) : error ? (
            <div className="py-12 bg-white rounded-xl border border-gray-200">
              <ErrorState title="Error Loading Applications" message={error} onRetry={fetchApplications} />
            </div>
          ) : applications.length === 0 ? (
            <div className="py-12 bg-white rounded-xl border border-gray-200">
              <EmptyState
                title="No Candidate Applications Found"
                description={
                  searchQuery || typeFilter !== 'all' || statusFilter !== 'all'
                    ? 'No candidates match your current filter parameters. Try clearing or broadening your search.'
                    : 'No candidate applications have been submitted to the recruitment portal yet.'
                }
              />
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Reference ID</th>
                      <th className="px-6 py-3.5">Candidate Details</th>
                      <th className="px-6 py-3.5">Target Position</th>
                      <th className="px-6 py-3.5">Type</th>
                      <th className="px-6 py-3.5">Key Skills</th>
                      <th className="px-6 py-3.5">Review Status</th>
                      <th className="px-6 py-3.5">Submitted</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-xs text-blue-600">
                          {app.id}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900">{app.fullName}</div>
                          <div className="text-xs text-gray-500">{app.email}</div>
                          <div className="text-xs text-gray-500">{app.mobile}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{app.positionTitle}</div>
                          <div className="text-xs text-gray-500">{app.company}</div>
                          {app.extraFields?.programType && (
                            <span className="inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-brand-violet border border-purple-200">
                              {app.extraFields.programType === 'paid_internship'
                                ? 'Paid (₹1,299)'
                                : app.extraFields.programType === 'course'
                                ? 'Course (₹899)'
                                : 'Unpaid (Free)'}
                            </span>
                          )}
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
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {app.skills.slice(0, 3).map((s, idx) => (
                              <span
                                key={idx}
                                className="inline-block px-1.5 py-0.5 text-2xs bg-gray-100 text-gray-700 rounded"
                              >
                                {s}
                              </span>
                            ))}
                            {app.skills.length > 3 && (
                              <span className="text-2xs text-gray-400 self-center">
                                +{app.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-md border ${getStatusBadge(
                              app.status
                            )}`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                          {new Date(app.submittedAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Link to={`/hr/applications/${app.id}`}>
                            <Button variant="ghost" size="sm">
                              Review Candidate &rarr;
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    Showing page <span className="font-semibold text-gray-800">{page}</span> of{' '}
                    <span className="font-semibold text-gray-800">{totalPages}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      &larr; Previous
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      Next &rarr;
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

