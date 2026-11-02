import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Building2, Clock, CheckCircle2 } from 'lucide-react';
import type { InternshipListing } from '../../../../shared/types';
import { Button } from '../common/Button';

interface InternshipCardProps {
  internship: InternshipListing;
}

export const InternshipCard: React.FC<InternshipCardProps> = ({ internship }) => {
  return (
    <div
      data-testid="internship-card"
      className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-2xs hover:shadow-subtle hover:border-brand-violet transition-all flex flex-col justify-between space-y-5"
    >
      <div className="space-y-4">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-purple-100 text-brand-violet border border-purple-200">
              {internship.division}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded border bg-blue-50 text-blue-800 border-blue-200">
              {internship.duration} &middot; {internship.workMode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
              {internship.status === 'available' ? 'Accepting Applications' : internship.status}
            </span>
            {internship.isDemo && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                DEMO PROGRAM
              </span>
            )}
          </div>
        </div>

        {/* Title & Division Info */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-brand-violet transition-colors">
            {internship.title}
          </h3>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5 font-medium">
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
            <span>Ref ID: <strong className="font-mono text-gray-700">{internship.id}</strong></span>
          </p>
        </div>

        {/* Location & Duration Metadata */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{internship.location}</span>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{internship.duration} Program</span>
          </span>
        </div>

        {/* Stipend Transparency */}
        <div className="bg-surface-light p-3 rounded-lg border border-border-light text-xs space-y-1">
          <span className="text-gray-400 block uppercase font-mono tracking-wider text-[10px]">
            Learning Stipend
          </span>
          <span className="font-semibold text-gray-900">
            {internship.stipend || '[Stipend to be confirmed upon selection by hiring desk]'}
          </span>
        </div>

        {/* Short Summary */}
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2">
          {internship.summary}
        </p>

        {/* Required Skills Tags */}
        {internship.requiredSkills && internship.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {internship.requiredSkills.slice(0, 4).map((skill, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2 py-0.5 bg-gray-100 text-gray-700 rounded"
              >
                {skill}
              </span>
            ))}
            {internship.requiredSkills.length > 4 && (
              <span className="text-[11px] font-medium px-1.5 py-0.5 text-gray-400">
                +{internship.requiredSkills.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Eligibility Snippet */}
        {internship.eligibility && internship.eligibility.length > 0 && (
          <div className="text-xs text-gray-600 flex items-start gap-1.5 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-violet shrink-0 mt-0.5" />
            <span className="line-clamp-1">{internship.eligibility[0]}</span>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Calendar className="w-3.5 h-3.5 text-gray-400" />
          <span>Deadline: <strong>{internship.deadline}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/careers/internships/${internship.id}`}>
            <Button variant="ghost" size="sm" className="w-full sm:w-auto text-xs">
              View Details
            </Button>
          </Link>
          <Link to={`/careers/internships/${internship.id}/apply`}>
            <Button variant="secondary" size="sm" className="w-full sm:w-auto font-semibold">
              Apply Now &rarr;
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default InternshipCard;
