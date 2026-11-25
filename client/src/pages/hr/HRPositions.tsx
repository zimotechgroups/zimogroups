import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { hrApi } from '../../api/hr';
import { HRNav } from './HRNav';
import { LoadingState } from '../../components/common/LoadingState';
import { ErrorState } from '../../components/common/ErrorState';
import { Button } from '../../components/common/Button';
import { SEO } from '../../components/common/SEO';
import type {
  JobOpening,
  JobStatus,
  InternshipListing,
  InternshipAvailabilityStatus,
  JobCompany,
  JobWorkplaceType,
  EmploymentType,
  InternshipWorkMode,
} from '../../../../shared/types';
import {
  JOB_COMPANIES,
  JOB_WORKPLACE_TYPES,
  EMPLOYMENT_TYPES,
  JOB_STATUSES,
  INTERNSHIP_WORK_MODES,
  INTERNSHIP_AVAILABILITY_STATUSES,
} from '../../../../shared/types';
import { useAuth } from '../../context/AuthContext';

export const HRPositions: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'jobs' | 'internships'>('internships');

  // Jobs state
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [jobsLoading, setJobsLoading] = useState<boolean>(true);
  const [jobsError, setJobsError] = useState<string | null>(null);

  // Internships state
  const [internships, setInternships] = useState<InternshipListing[]>([]);
  const [internshipsLoading, setInternshipsLoading] = useState<boolean>(true);
  const [internshipsError, setInternshipsError] = useState<string | null>(null);

  // Job Modal / Form State
  const [isJobModalOpen, setIsJobModalOpen] = useState<boolean>(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    company: 'ZIMO Networks' as JobCompany,
    department: 'Software Engineering',
    location: 'Viluppuram, Tamil Nadu',
    workplaceType: 'Hybrid' as JobWorkplaceType,
    employmentType: 'Full-time' as EmploymentType,
    requiredSkills: 'TypeScript, React, Node.js',
    qualifications: 'B.E. / B.Tech in CS, IT or equivalent',
    experience: '2+ years professional software development',
    responsibilities: 'Develop web apps, optimize APIs, write automated tests',
    applicationDeadline: '2026-12-31',
    status: 'published' as JobStatus,
    summary: 'Full-stack software engineering role supporting ZIMO Networks platforms.',
    salary: 'Commensurate with experience [Owner to Confirm]',
  });

  // Internship Modal / Form State
  const [isInternModalOpen, setIsInternModalOpen] = useState<boolean>(false);
  const [editingInternId, setEditingInternId] = useState<string | null>(null);
  const [internFormData, setInternFormData] = useState({
    title: '',
    division: 'ZIMO Networks' as string,
    requiredSkills: 'JavaScript, HTML/CSS, Git',
    eligibility: 'Pre-final or final year engineering / MCA students',
    duration: '3 Months',
    workMode: 'Hybrid' as InternshipWorkMode,
    location: 'Viluppuram, Tamil Nadu',
    stipend: '₹10,000 / month [Owner to Confirm]',
    responsibilities: 'Assist in front-end component development and bug fixing',
    deadline: '2026-12-31',
    status: 'available' as InternshipAvailabilityStatus,
    summary: 'Practical hands-on web development internship with ZIMO Networks engineering team.',
  });

  const [saving, setSaving] = useState<boolean>(false);

  const isViewer = user?.role === 'hr_viewer';

  const fetchJobs = async () => {
    setJobsLoading(true);
    setJobsError(null);
    const res = await hrApi.getJobs();
    if (res.success && res.jobs) {
      setJobs(res.jobs);
    } else {
      setJobsError(res.error || 'Failed to load job openings.');
    }
    setJobsLoading(false);
  };

  const fetchInternships = async () => {
    setInternshipsLoading(true);
    setInternshipsError(null);
    const res = await hrApi.getInternships();
    if (res.success && res.internships) {
      setInternships(res.internships);
    } else {
      setInternshipsError(res.error || 'Failed to load internships.');
    }
    setInternshipsLoading(false);
  };

  useEffect(() => {
    fetchJobs();
    fetchInternships();
  }, []);

  // Job Status quick actions
  const handleJobStatusChange = async (jobId: string, newStatus: JobStatus) => {
    const res = await hrApi.updateJobStatus(jobId, newStatus);
    if (res.success && res.job) {
      setJobs((prev) => prev.map((j) => (j.id === jobId ? res.job : j)));
    } else {
      alert(res.error || 'Failed to update job status.');
    }
  };

  // Internship Status quick actions
  const handleInternshipStatusChange = async (
    internshipId: string,
    newStatus: InternshipAvailabilityStatus
  ) => {
    const res = await hrApi.updateInternshipStatus(internshipId, newStatus);
    if (res.success && res.internship) {
      setInternships((prev) => prev.map((i) => (i.id === internshipId ? res.internship : i)));
    } else {
      alert(res.error || 'Failed to update internship status.');
    }
  };

  // Open Job Modal for Create
  const handleOpenCreateJob = () => {
    setEditingJobId(null);
    setJobFormData({
      title: '',
      company: 'ZIMO Networks',
      department: 'Engineering',
      location: 'Viluppuram, Tamil Nadu',
      workplaceType: 'Hybrid',
      employmentType: 'Full-time',
      requiredSkills: 'TypeScript, React, Node.js',
      qualifications: 'B.E. / B.Tech or equivalent degree',
      experience: '1-3 years experience',
      responsibilities: 'Build performant web applications, collaborate with cross-functional teams',
      applicationDeadline: '2026-12-31',
      status: 'draft',
      summary: 'New position opening at ZIMO.',
      salary: '[Owner to Confirm]',
    });
    setIsJobModalOpen(true);
  };

  // Open Job Modal for Edit
  const handleOpenEditJob = (job: JobOpening) => {
    setEditingJobId(job.id);
    setJobFormData({
      title: job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, ''),
      company: job.company,
      department: job.department,
      location: job.location,
      workplaceType: job.workplaceType,
      employmentType: job.employmentType,
      requiredSkills: job.requiredSkills.join(', '),
      qualifications: job.qualifications.join(', '),
      experience: job.experience,
      responsibilities: job.responsibilities.join('; '),
      applicationDeadline: job.applicationDeadline,
      status: job.status,
      summary: (job.summary || '').replace(/^\[(DEMO|TEST)(?:\s*(?:OPENING|INTERNSHIP|EXPIRED|DRAFT|CLOSED))?\]\s*/i, ''),
      salary: job.salary || '',
    });
    setIsJobModalOpen(true);
  };

  // Save Job
  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload: Partial<JobOpening> = {
      title: jobFormData.title,
      company: jobFormData.company,
      department: jobFormData.department,
      location: jobFormData.location,
      workplaceType: jobFormData.workplaceType,
      employmentType: jobFormData.employmentType,
      requiredSkills: jobFormData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      qualifications: jobFormData.qualifications.split(',').map((s) => s.trim()).filter(Boolean),
      experience: jobFormData.experience,
      responsibilities: jobFormData.responsibilities.split(/[;\n]/).map((s) => s.trim()).filter(Boolean),
      applicationDeadline: jobFormData.applicationDeadline,
      status: jobFormData.status,
      summary: jobFormData.summary,
      salary: jobFormData.salary || undefined,
    };

    if (editingJobId) {
      const res = await hrApi.updateJob(editingJobId, payload);
      if (res.success && res.job) {
        setJobs((prev) => prev.map((j) => (j.id === editingJobId ? res.job : j)));
        setIsJobModalOpen(false);
      } else {
        alert(res.error || 'Failed to update job opening.');
      }
    } else {
      const res = await hrApi.createJob(payload);
      if (res.success && res.job) {
        setJobs((prev) => [res.job, ...prev]);
        setIsJobModalOpen(false);
      } else {
        alert(res.error || 'Failed to create job opening.');
      }
    }
    setSaving(false);
  };

  // Open Internship Modal for Create
  const handleOpenCreateIntern = () => {
    setEditingInternId(null);
    setInternFormData({
      title: '',
      division: 'ZIMO Networks',
      requiredSkills: 'Web Technologies, Git',
      eligibility: 'Engineering / Science college students',
      duration: '3 Months',
      workMode: 'On-site',
      location: 'Viluppuram, Tamil Nadu',
      stipend: '[Stipend to Confirm]',
      responsibilities: 'Assist senior teams with technical testing and documentation',
      deadline: '2026-12-31',
      status: 'draft',
      summary: 'Internship track designed for student development.',
    });
    setIsInternModalOpen(true);
  };

  // Open Internship Modal for Edit
  const handleOpenEditIntern = (intern: InternshipListing) => {
    setEditingInternId(intern.id);
    setInternFormData({
      title: intern.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, ''),
      division: intern.division,
      requiredSkills: intern.requiredSkills.join(', '),
      eligibility: intern.eligibility.join(', '),
      duration: intern.duration,
      workMode: intern.workMode,
      location: intern.location,
      stipend: intern.stipend || '',
      responsibilities: intern.responsibilities.join('; '),
      deadline: intern.deadline,
      status: intern.status,
      summary: (intern.summary || '').replace(/^\[(DEMO|TEST)(?:\s*(?:OPENING|INTERNSHIP|EXPIRED|DRAFT|CLOSED|RECORD))?\]\s*/i, ''),
    });
    setIsInternModalOpen(true);
  };

  // Save Internship
  const handleSaveInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload: Partial<InternshipListing> = {
      title: internFormData.title,
      division: internFormData.division,
      requiredSkills: internFormData.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      eligibility: internFormData.eligibility.split(',').map((s) => s.trim()).filter(Boolean),
      duration: internFormData.duration,
      workMode: internFormData.workMode,
      location: internFormData.location,
      stipend: internFormData.stipend || undefined,
      responsibilities: internFormData.responsibilities.split(/[;\n]/).map((s) => s.trim()).filter(Boolean),
      deadline: internFormData.deadline,
      status: internFormData.status,
      summary: internFormData.summary,
    };

    if (editingInternId) {
      const res = await hrApi.updateInternship(editingInternId, payload);
      if (res.success && res.internship) {
        setInternships((prev) => prev.map((i) => (i.id === editingInternId ? res.internship : i)));
        setIsInternModalOpen(false);
      } else {
        alert(res.error || 'Failed to update internship position.');
      }
    } else {
      const res = await hrApi.createInternship(payload);
      if (res.success && res.internship) {
        setInternships((prev) => [res.internship, ...prev]);
        setIsInternModalOpen(false);
      } else {
        alert(res.error || 'Failed to create internship position.');
      }
    }
    setSaving(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
      case 'available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'draft':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'closed':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'archived':
        return 'bg-zinc-100 text-zinc-600 border-zinc-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <SEO title="Manage Positions & Postings | ZIMO Networks Admin" noIndex={true} />
      <HRNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Position & Opening Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage lifecycle states (draft, publish, unpublish, close, archive) for jobs and internships.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!isViewer && (
              <>
                {activeTab === 'jobs' ? (
                  <Button variant="primary" size="sm" onClick={handleOpenCreateJob} data-testid="create-job-btn">
                    + Create Job Opening
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" onClick={handleOpenCreateIntern} data-testid="create-internship-btn">
                    + Create Internship Track
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Tab Controls */}
        <div className="mt-6 flex border-b border-gray-200 space-x-6">
          <button
            onClick={() => setActiveTab('internships')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'internships'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
            data-testid="tab-internships"
          >
            Internship Programs ({internships.length}) &bull; Active Offerings
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'jobs'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
            data-testid="tab-jobs"
          >
            Job Openings ({jobs.length}) &bull; No Openings
          </button>
        </div>

        {/* Jobs Tab Content */}
        {activeTab === 'jobs' && (
          <div className="mt-6">
            {/* Notice: No Job Openings */}
            <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-amber-950">Company Status: No Active Job Openings</h4>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                  ZIMO Groups does not currently offer lateral or full-time job openings. The company exclusively provides student internships and technical certification courses. All active student applications should be managed through the <strong>Internship Programs</strong> tab.
                </p>
              </div>
            </div>
            {jobsLoading ? (
              <div className="py-20 bg-white rounded-xl border border-gray-200">
                <LoadingState message="Loading job listings..." />
              </div>
            ) : jobsError ? (
              <div className="py-12 bg-white rounded-xl border border-gray-200">
                <ErrorState title="Error Loading Jobs" message={jobsError} onRetry={fetchJobs} />
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                    <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3.5">Job ID</th>
                        <th className="px-6 py-3.5">Role Title & Company</th>
                        <th className="px-6 py-3.5">Department</th>
                        <th className="px-6 py-3.5">Workplace & Type</th>
                        <th className="px-6 py-3.5">Deadline</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {jobs.map((job) => (
                        <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono font-medium text-xs text-blue-600">
                            {job.id.replace(/^(?:DEMO|TEST)-/, '')}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-gray-900">{job.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '')}</div>
                            <div className="text-xs text-gray-500">{job.company}</div>
                          </td>
                          <td className="px-6 py-4 text-gray-800">{job.department}</td>
                          <td className="px-6 py-4 text-xs text-gray-600">
                            {job.workplaceType} &bull; {job.employmentType}
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                            {job.applicationDeadline}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-md border uppercase tracking-wider ${getStatusBadge(
                                job.status
                              )}`}
                            >
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            {!isViewer ? (
                              <div className="flex justify-end gap-1.5">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleOpenEditJob(job)}
                                >
                                  Edit
                                </Button>

                                {job.status === 'draft' && (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handleJobStatusChange(job.id, 'published')}
                                  >
                                    Publish
                                  </Button>
                                )}
                                {job.status === 'published' && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleJobStatusChange(job.id, 'draft')}
                                    >
                                      Unpublish
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleJobStatusChange(job.id, 'closed')}
                                      className="text-amber-600 hover:text-amber-800"
                                    >
                                      Close
                                    </Button>
                                  </>
                                )}
                                {job.status === 'closed' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleJobStatusChange(job.id, 'archived')}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    Archive
                                  </Button>
                                )}
                                {job.status === 'archived' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleJobStatusChange(job.id, 'draft')}
                                  >
                                    Restore (Draft)
                                  </Button>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">Read-Only</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Internships Tab Content */}
        {activeTab === 'internships' && (
          <div className="mt-6">
            {internshipsLoading ? (
              <div className="py-20 bg-white rounded-xl border border-gray-200">
                <LoadingState message="Loading internship programs..." />
              </div>
            ) : internshipsError ? (
              <div className="py-12 bg-white rounded-xl border border-gray-200">
                <ErrorState
                  title="Error Loading Internships"
                  message={internshipsError}
                  onRetry={fetchInternships}
                />
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                    <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3.5">Internship ID</th>
                        <th className="px-6 py-3.5">Track Title & Division</th>
                        <th className="px-6 py-3.5">Duration & Mode</th>
                        <th className="px-6 py-3.5">Location</th>
                        <th className="px-6 py-3.5">Deadline</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {internships.map((intern) => (
                        <tr key={intern.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono font-medium text-xs text-purple-600">
                            {intern.id.replace(/^(?:DEMO|TEST)-/, '')}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-gray-900">{intern.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '')}</div>
                            <div className="text-xs text-gray-500">{intern.division}</div>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-700">
                            {intern.duration} &bull; {intern.workMode}
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-700">{intern.location}</td>
                          <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                            {intern.deadline}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-md border uppercase tracking-wider ${getStatusBadge(
                                intern.status
                              )}`}
                            >
                              {intern.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            {!isViewer ? (
                              <div className="flex justify-end gap-1.5">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleOpenEditIntern(intern)}
                                >
                                  Edit
                                </Button>

                                {intern.status === 'draft' && (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() =>
                                      handleInternshipStatusChange(intern.id, 'available')
                                    }
                                  >
                                    Publish (Available)
                                  </Button>
                                )}
                                {intern.status === 'available' && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        handleInternshipStatusChange(intern.id, 'draft')
                                      }
                                    >
                                      Unpublish
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        handleInternshipStatusChange(intern.id, 'closed')
                                      }
                                      className="text-amber-600 hover:text-amber-800"
                                    >
                                      Close
                                    </Button>
                                  </>
                                )}
                                {intern.status === 'closed' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      handleInternshipStatusChange(intern.id, 'archived')
                                    }
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    Archive
                                  </Button>
                                )}
                                {intern.status === 'archived' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      handleInternshipStatusChange(intern.id, 'draft')
                                    }
                                  >
                                    Restore (Draft)
                                  </Button>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">Read-Only</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create/Edit Job Modal */}
        {isJobModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">
                  {editingJobId ? `Edit Job Opening (${editingJobId})` : 'Create New Job Opening'}
                </h3>
                <button
                  onClick={() => setIsJobModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveJob} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormData.title}
                    onChange={(e) => setJobFormData({ ...jobFormData, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                    placeholder="e.g. Senior Full-Stack Engineer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Company Division *
                    </label>
                    <select
                      value={jobFormData.company}
                      onChange={(e) =>
                        setJobFormData({ ...jobFormData, company: e.target.value as JobCompany })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {JOB_COMPANIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobFormData.department}
                      onChange={(e) =>
                        setJobFormData({ ...jobFormData, department: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Workplace Type *
                    </label>
                    <select
                      value={jobFormData.workplaceType}
                      onChange={(e) =>
                        setJobFormData({
                          ...jobFormData,
                          workplaceType: e.target.value as JobWorkplaceType,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {JOB_WORKPLACE_TYPES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Employment Type *
                    </label>
                    <select
                      value={jobFormData.employmentType}
                      onChange={(e) =>
                        setJobFormData({
                          ...jobFormData,
                          employmentType: e.target.value as EmploymentType,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {EMPLOYMENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Status *
                    </label>
                    <select
                      value={jobFormData.status}
                      onChange={(e) =>
                        setJobFormData({ ...jobFormData, status: e.target.value as JobStatus })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {JOB_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobFormData.location}
                      onChange={(e) => setJobFormData({ ...jobFormData, location: e.target.value })}
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Application Deadline (YYYY-MM-DD) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="2026-12-31"
                      value={jobFormData.applicationDeadline}
                      onChange={(e) =>
                        setJobFormData({ ...jobFormData, applicationDeadline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Required Skills (comma separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormData.requiredSkills}
                    onChange={(e) =>
                      setJobFormData({ ...jobFormData, requiredSkills: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Qualifications (comma separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormData.qualifications}
                    onChange={(e) =>
                      setJobFormData({ ...jobFormData, qualifications: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Experience Requirements *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormData.experience}
                    onChange={(e) =>
                      setJobFormData({ ...jobFormData, experience: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Responsibilities (separated by semicolon or newline) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={jobFormData.responsibilities}
                    onChange={(e) =>
                      setJobFormData({ ...jobFormData, responsibilities: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Position Summary *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={jobFormData.summary}
                    onChange={(e) => setJobFormData({ ...jobFormData, summary: e.target.value })}
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button variant="ghost" onClick={() => setIsJobModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={saving}>
                    {saving ? 'Saving...' : editingJobId ? 'Save Updates' : 'Create Job'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create/Edit Internship Modal */}
        {isInternModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">
                  {editingInternId
                    ? `Edit Internship (${editingInternId})`
                    : 'Create New Internship Track'}
                </h3>
                <button
                  onClick={() => setIsInternModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSaveInternship} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Internship Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={internFormData.title}
                    onChange={(e) =>
                      setInternFormData({ ...internFormData, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                    placeholder="e.g. Real Estate Market Survey Intern"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Division *
                    </label>
                    <select
                      value={internFormData.division}
                      onChange={(e) =>
                        setInternFormData({
                          ...internFormData,
                          division: e.target.value as
                            | 'ZIMO Groups Corporate'
                            | 'ZIMO Estate'
                            | 'ZIMO Networks',
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      <option value="ZIMO Estate">ZIMO Estate</option>
                      <option value="ZIMO Networks">ZIMO Networks</option>
                      <option value="ZIMO Groups Corporate">ZIMO Groups Corporate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Duration *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 3 Months"
                      value={internFormData.duration}
                      onChange={(e) =>
                        setInternFormData({ ...internFormData, duration: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Work Mode *
                    </label>
                    <select
                      value={internFormData.workMode}
                      onChange={(e) =>
                        setInternFormData({
                          ...internFormData,
                          workMode: e.target.value as InternshipWorkMode,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {INTERNSHIP_WORK_MODES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Status *
                    </label>
                    <select
                      value={internFormData.status}
                      onChange={(e) =>
                        setInternFormData({
                          ...internFormData,
                          status: e.target.value as InternshipAvailabilityStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg bg-white"
                    >
                      {INTERNSHIP_AVAILABILITY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={internFormData.location}
                      onChange={(e) =>
                        setInternFormData({ ...internFormData, location: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Application Deadline (YYYY-MM-DD) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="2026-12-31"
                      value={internFormData.deadline}
                      onChange={(e) =>
                        setInternFormData({ ...internFormData, deadline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Stipend Terms (Only confirmed, never assumed)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ₹10,000 / month [Owner to Confirm]"
                      value={internFormData.stipend}
                      onChange={(e) =>
                        setInternFormData({ ...internFormData, stipend: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Required Skills (comma separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={internFormData.requiredSkills}
                    onChange={(e) =>
                      setInternFormData({ ...internFormData, requiredSkills: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Eligibility Criteria (comma separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={internFormData.eligibility}
                    onChange={(e) =>
                      setInternFormData({ ...internFormData, eligibility: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Responsibilities (separated by semicolon or newline) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={internFormData.responsibilities}
                    onChange={(e) =>
                      setInternFormData({ ...internFormData, responsibilities: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Track Summary *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={internFormData.summary}
                    onChange={(e) =>
                      setInternFormData({ ...internFormData, summary: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button variant="ghost" onClick={() => setIsInternModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={saving}>
                    {saving ? 'Saving...' : editingInternId ? 'Save Updates' : 'Create Internship'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
