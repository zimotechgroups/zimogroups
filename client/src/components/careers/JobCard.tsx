import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Calendar, Building2 } from 'lucide-react';
import type { JobOpening } from '../../../../shared/types';
import { Button } from '../common/Button';

interface JobCardProps {
  job: JobOpening;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-2xs hover:shadow-subtle hover:border-brand-violet transition-all flex flex-col justify-between space-y-5">
      <div className="space-y-4">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-purple-100 text-brand-violet border border-purple-200">
              {job.company}
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                job.employmentType === 'Internship'
                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {job.employmentType}
            </span>
          </div>

          {job.isDemo && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
              DEMO ROLE
            </span>
          )}
        </div>

        {/* Job Title & Department */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-brand-violet transition-colors">
            {job.title}
          </h3>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5 font-medium">
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.department}</span>
          </p>
        </div>

        {/* Location & Arrangement */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{job.location}</span>
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{job.workplaceType}</span>
          </span>
        </div>

        {/* Short Summary */}
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2">
          {job.summary}
        </p>

        {/* Required Skills Tags */}
        {job.requiredSkills && job.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {job.requiredSkills.slice(0, 4).map((skill, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2 py-0.5 bg-gray-100 text-gray-700 rounded"
              >
                {skill}
              </span>
            ))}
            {job.requiredSkills.length > 4 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 text-slate-700 bg-slate-100 rounded-md">
                +{job.requiredSkills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Calendar className="w-3.5 h-3.5 text-gray-400" />
          <span>Deadline: <strong>{job.applicationDeadline}</strong></span>
        </div>

        <Link to={`/careers/jobs/${job.id}`}>
          <Button variant="secondary" size="sm" className="w-full sm:w-auto font-semibold">
            View Role &amp; Apply &rarr;
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
