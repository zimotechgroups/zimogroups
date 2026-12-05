import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { hrApi } from '../../api/hr';
import { HRNav } from './HRNav';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';
import { Button } from '../../components/common/Button';
import { SEO } from '../../components/common/SEO';
import type { HRUnifiedApplication, HRApplicationStatus } from '../../../../shared/types';
import { HR_APPLICATION_STATUSES } from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';

export const HRApplicationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [application, setApplication] = useState<HRUnifiedApplication | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Status Update state
  const [selectedStatus, setSelectedStatus] = useState<HRApplicationStatus>('Submitted');
  const [statusNote, setStatusNote] = useState<string>('');
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [statusSuccessMessage, setStatusSuccessMessage] = useState<string | null>(null);

  // Notes state
  const [newNoteText, setNewNoteText] = useState<string>('');
  const [addingNote, setAddingNote] = useState<boolean>(false);
  const [noteSuccessMessage, setNoteSuccessMessage] = useState<string | null>(null);

  // Resume download state
  const [downloadingResume, setDownloadingResume] = useState<boolean>(false);

  const isViewer = user?.role === 'hr_viewer';

  const fetchApplication = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    const res = await hrApi.getApplicationById(id);
    if (res.success && res.application) {
      setApplication(res.application);
      setSelectedStatus(res.application.status);
    } else {
      setError(res.error || `Unable to load application with reference '${id}'.`);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application) return;

    setUpdatingStatus(true);
    setStatusSuccessMessage(null);

    const res = await hrApi.updateStatus(application.id, selectedStatus, statusNote.trim() || undefined);
    if (res.success && res.application) {
      setApplication(res.application);
      setStatusSuccessMessage(`Status successfully updated to ${selectedStatus}.`);
      setStatusNote('');
      setTimeout(() => setStatusSuccessMessage(null), 4000);
    } else {
      alert(res.error || 'Failed to update candidate status.');
    }
    setUpdatingStatus(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!application || !newNoteText.trim()) return;

    setAddingNote(true);
    setNoteSuccessMessage(null);

    const res = await hrApi.addNote(application.id, newNoteText.trim());
    if (res.success && res.note) {
      setApplication((prev) =>
        prev
          ? {
              ...prev,
              notes: [...(prev.notes || []), res.note],
            }
          : prev
      );
      setNewNoteText('');
      setNoteSuccessMessage('Recruitment note recorded successfully.');
      setTimeout(() => setNoteSuccessMessage(null), 4000);
    } else {
      alert(res.error || 'Failed to record recruitment note.');
    }
    setAddingNote(false);
  };

  const handleDownloadResume = async () => {
    if (!application) return;
    setDownloadingResume(true);
    const res = await hrApi.downloadResume(application.id, application.resume?.originalName);
    if (!res.success) {
      alert(res.error || 'Failed to download candidate resume.');
    }
    setDownloadingResume(false);
  };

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
      <SEO title="Candidate Application Evaluation | ZIMO Networks Admin" noIndex={true} />
      <HRNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/hr/applications"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            &larr; Back to Candidate Applications
          </Link>
          <span className="text-xs font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded">
            ID: {id}
          </span>
        </div>

        {loading ? (
          <div className="py-24 bg-white rounded-xl border border-gray-200">
            <LoadingState message="Loading candidate application file..." />
          </div>
        ) : error ? (
          <div className="py-12 bg-white rounded-xl border border-gray-200">
            <ErrorState title="Application Not Found" message={error} onRetry={fetchApplication} />
          </div>
        ) : application ? (
          <div className="space-y-8">
            {/* Candidate Header Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xs p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 border-b border-gray-200 pb-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                      {application.fullName}
                    </h1>
                    <span
                      className={`inline-flex px-3 py-1 text-xs font-bold rounded-md border ${getStatusBadge(
                        application.status
                      )}`}
                      data-testid="current-status-badge"
                    >
                      {application.status}
                    </span>
                    <span
                      className={`inline-flex px-2 py-0.5 text-xs font-bold rounded-full uppercase tracking-wider ${
                        application.type === 'job'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {application.type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    Applied for{' '}
                    <strong className="text-gray-900">{application.positionTitle}</strong> at{' '}
                    <span className="text-blue-700 font-medium">{application.company}</span>
                  </p>
                </div>

                {/* Resume Download Action */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <Button
                    variant="primary"
                    onClick={handleDownloadResume}
                    disabled={downloadingResume}
                    data-testid="download-resume-btn"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    {downloadingResume ? 'Downloading Document...' : 'Download Resume (Secure)'}
                  </Button>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase">
                    Contact Email
                  </span>
                  <a
                    href={`mailto:${application.email}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {application.email}
                  </a>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase">
                    Phone / Mobile
                  </span>
                  <span className="font-medium text-gray-900">{application.mobile}</span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase">
                    Submitted Date
                  </span>
                  <span className="font-medium text-gray-900">
                    {new Date(application.submittedAt).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase">
                    Retention Compliance
                  </span>
                  <span className="font-medium text-gray-600">
                    180 Days (Purge: {new Date(application.retentionPurgeDate).toLocaleDateString()})
                  </span>
                </div>
              </div>

              {/* Educational & Experience Background */}
              <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Education & Credentials
                  </span>
                  <p className="text-gray-800 font-medium bg-gray-50 p-3 rounded-lg border border-gray-200">
                    {application.education}
                  </p>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Relevant Experience
                  </span>
                  <p className="text-gray-800 font-medium bg-gray-50 p-3 rounded-lg border border-gray-200">
                    {application.experienceYears !== undefined
                      ? `${application.experienceYears} Years`
                      : 'Academic / Internship Candidate'}
                  </p>
                </div>
              </div>

              {/* Key Competencies & Skills */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <span className="block text-xs font-semibold text-gray-600 uppercase mb-2">
                  Verified Candidate Skills & Competencies
                </span>
                <div className="flex flex-wrap gap-2">
                  {application.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-md border border-blue-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Extra Parameters */}
              {application.extraFields && (
                <div className="mt-6 pt-6 border-t border-gray-100 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {application.extraFields.programType && (
                      <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="font-semibold text-purple-900 uppercase block text-[10px]">
                          Program Category
                        </span>
                        <span className="text-brand-violet font-bold text-sm">
                          {application.extraFields.programType === 'paid_internship'
                            ? 'Paid Internship'
                            : application.extraFields.programType === 'course'
                            ? 'Certification Course'
                            : 'Unpaid Internship'}
                        </span>
                      </div>
                    )}
                    {application.extraFields.fee && (
                      <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                        <span className="font-semibold text-emerald-900 uppercase block text-[10px]">
                          Program Fee / Pricing
                        </span>
                        <span className="text-emerald-800 font-extrabold text-sm">
                          {application.extraFields.fee}
                        </span>
                      </div>
                    )}
                    {application.extraFields.selectedTrack && (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <span className="font-semibold text-gray-500 uppercase block text-[10px]">
                          Selected Track / Course
                        </span>
                        <span className="text-gray-900 font-bold">
                          {application.extraFields.selectedTrack}
                        </span>
                      </div>
                    )}
                    {application.extraFields.yearOfStudy && (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <span className="font-semibold text-gray-500 uppercase block text-[10px]">
                          Academic Year
                        </span>
                        <span className="text-gray-900 font-semibold">
                          {application.extraFields.yearOfStudy}
                        </span>
                      </div>
                    )}
                    {application.extraFields.portfolioUrl && (
                      <div>
                        <span className="font-semibold text-gray-500 uppercase block">Portfolio / Work</span>
                        <a
                          href={application.extraFields.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline break-all"
                        >
                          {application.extraFields.portfolioUrl}
                        </a>
                      </div>
                    )}
                    {application.extraFields.currentLocation && (
                      <div>
                        <span className="font-semibold text-gray-500 uppercase block">Current Location</span>
                        <span className="text-gray-800">{application.extraFields.currentLocation}</span>
                      </div>
                    )}
                    {application.extraFields.noticePeriodDays !== undefined && (
                      <div>
                        <span className="font-semibold text-gray-500 uppercase block">Notice Period</span>
                        <span className="text-gray-800">{application.extraFields.noticePeriodDays} Days</span>
                      </div>
                    )}
                  </div>

                  {application.extraFields.queries && (
                    <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                      <span className="font-bold text-amber-900 text-xs block">
                        Student Queries / Learning Goals:
                      </span>
                      <p className="text-gray-800 text-xs leading-relaxed whitespace-pre-wrap">
                        {application.extraFields.queries}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Split Grid: Status Pipeline Transition & Status Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Status Update Form */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-2xs p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Transition Candidate Status</h2>
                <p className="text-xs text-gray-500 mb-6">
                  Update candidate recruitment stage in accordance with interview evaluations.
                </p>

                {isViewer ? (
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                    <p className="font-semibold text-gray-800">Read-Only Access</p>
                    <p className="mt-1">
                      Your role (<code className="text-xs bg-gray-200 px-1 py-0.5 rounded">hr_viewer</code>) allows viewing candidate details. Modifying candidate stages requires an HR Manager or Super Admin account.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleStatusChange} className="space-y-4">
                    {statusSuccessMessage && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold">
                        {statusSuccessMessage}
                      </div>
                    )}

                    <div>
                      <label htmlFor="pipeline-status-select" className="block text-xs font-semibold text-gray-700 mb-1">
                        New Candidate Status
                      </label>
                      <select
                        id="pipeline-status-select"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value as HRApplicationStatus)}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        data-testid="status-select-input"
                      >
                        {HR_APPLICATION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="status-note-input" className="block text-xs font-semibold text-gray-700 mb-1">
                        Transition Note / Justification (Optional)
                      </label>
                      <textarea
                        id="status-note-input"
                        rows={3}
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                        placeholder="e.g. Completed technical round; moving to managerial interview..."
                        className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={updatingStatus}
                      data-testid="submit-status-btn"
                    >
                      {updatingStatus ? 'Updating Status...' : 'Save Status Transition'}
                    </Button>
                  </form>
                )}
              </div>

              {/* Status History Timeline */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-2xs p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Status History & Audit Trail</h2>
                <p className="text-xs text-gray-500 mb-6">
                  Complete historical record of status updates for this applicant.
                </p>

                <div className="flow-root">
                  <ul className="-mb-8">
                    {application.statusHistory.map((item, idx) => (
                      <li key={idx}>
                        <div className="relative pb-8">
                          {idx !== application.statusHistory.length - 1 && (
                            <span
                              className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                              aria-hidden="true"
                            />
                          )}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center ring-8 ring-white text-blue-600">
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </span>
                            </div>
                            <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                              <div>
                                <p className="text-sm font-semibold text-gray-900">
                                  Stage:{' '}
                                  <span
                                    className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded border ${getStatusBadge(
                                      item.status
                                    )}`}
                                  >
                                    {item.status}
                                  </span>
                                </p>
                                {item.notes && (
                                  <p className="mt-1 text-xs text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                                    {item.notes}
                                  </p>
                                )}
                                <p className="mt-0.5 text-xs text-gray-600">
                                  Updated by: {item.changedBy}
                                </p>
                              </div>
                              <div className="text-right text-xs whitespace-nowrap text-gray-500">
                                {new Date(item.changedAt).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Internal Recruitment Notes Section */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xs p-6 sm:p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Internal Recruitment Notes</h2>
                  <p className="text-xs text-gray-500">
                    Confidential evaluation notes visible strictly to HR Managers and Super Administrators.
                  </p>
                </div>
              </div>

              {isViewer ? (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                  <p className="font-semibold text-gray-800">Confidentiality Guard</p>
                  <p className="mt-1 text-xs">
                    Recruitment evaluation notes are restricted to HR Managers and Super Administrators. They are omitted from <code className="bg-gray-200 px-1 py-0.5 rounded">hr_viewer</code> sessions to preserve evaluator confidentiality.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Notes List */}
                  {(!application.notes || application.notes.length === 0) ? (
                    <div className="text-center py-6 text-xs text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                      No internal notes recorded for this applicant yet.
                    </div>
                  ) : (
                    <div className="space-y-3" data-testid="recruitment-notes-list">
                      {application.notes.map((note) => (
                        <div
                          key={note.id}
                          className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm"
                        >
                          <div className="flex justify-between items-center mb-1 text-xs text-gray-500">
                            <span className="font-semibold text-gray-800">
                              {note.authorEmail} ({note.authorRole})
                            </span>
                            <span>{new Date(note.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-gray-800 whitespace-pre-wrap">{note.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Note Form */}
                  <form onSubmit={handleAddNote} className="pt-4 border-t border-gray-200 space-y-3">
                    {noteSuccessMessage && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-semibold">
                        {noteSuccessMessage}
                      </div>
                    )}
                    <div>
                      <label htmlFor="add-note-textarea" className="block text-xs font-semibold text-gray-700 mb-1">
                        Add New Internal Evaluation Note
                      </label>
                      <textarea
                        id="add-note-textarea"
                        rows={3}
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        placeholder="Record evaluation findings, interview impressions, or background verification remarks..."
                        className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        data-testid="add-note-input"
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={addingNote || !newNoteText.trim()}
                      data-testid="submit-note-btn"
                    >
                      {addingNote ? 'Saving Note...' : 'Add Evaluation Note'}
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

