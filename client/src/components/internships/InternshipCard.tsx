import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Building2, Clock, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';
import type { InternshipListing } from '../../../../shared/types';
import { Button } from '../common/Button';

interface InternshipCardProps {
  internship: InternshipListing;
  onApplyClick?: (
    internship: InternshipListing,
    programType: 'paid_internship' | 'unpaid_internship' | 'course'
  ) => void;
}

export const InternshipCard: React.FC<InternshipCardProps> = ({ internship, onApplyClick }) => {
  const isCourse = internship.categoryType === 'course';
  const displayTitle = internship.title.replace(/^\[(DEMO|TEST)(?:\s*-\s*[A-Z]+)?\]\s*/i, '');
  const displaySummary = (internship.summary || '').replace(
    /^\[(DEMO|TEST)(?:\s*(?:OPENING|INTERNSHIP|EXPIRED|DRAFT|CLOSED|RECORD))?\]\s*/i,
    ''
  );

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
              {isCourse ? 'Certification Course' : internship.division}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded border bg-blue-50 text-blue-800 border-blue-200">
              {internship.duration} &middot; {internship.workMode}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isCourse ? (
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> ₹899 for Everyone
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                {internship.status === 'available' ? 'Accepting Applications' : internship.status}
              </span>
            )}
          </div>
        </div>

        {/* Title & Division Info */}
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-brand-violet transition-colors">
            {displayTitle}
          </h3>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5 font-medium">
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
            <span>Ref ID: <strong className="font-mono text-gray-700">{internship.id.replace(/^(?:DEMO|TEST)-/, '')}</strong></span>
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
            <span>{internship.duration}</span>
          </span>
        </div>

        {/* Pricing / Options Banner */}
        {isCourse ? (
          <div className="bg-blue-50/80 p-3 rounded-xl border border-blue-200 text-xs flex items-center justify-between">
            <div>
              <span className="text-blue-900 font-extrabold text-sm">Course Fee: ₹899</span>
              <p className="text-[11px] text-blue-700">Official Certification &amp; Practical Capstone Included</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-white text-blue-800 rounded border border-blue-300">
              Standard Fee
            </span>
          </div>
        ) : (
          <div className="bg-purple-50/70 p-3 rounded-xl border border-purple-100 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-gray-500 text-[10px] uppercase font-mono tracking-wider block">
                Available Enrollment Options
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-bold text-brand-violet">Paid: ₹1,299</span>
                <span className="text-gray-300">|</span>
                <span className="font-semibold text-emerald-700">Unpaid: Free</span>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white text-purple-900 border border-purple-200">
              No Stipend
            </span>
          </div>
        )}

        {/* Short Summary */}
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-2">
          {displaySummary}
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

      {/* Card Footer with Two Buttons for Internships and One for Courses */}
      <div className="pt-4 border-t border-gray-100 flex flex-col space-y-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>Deadline: <strong>{internship.deadline}</strong></span>
          </div>
          <Link
            to={`/careers/internships/${internship.id}`}
            className="text-brand-violet hover:underline font-semibold"
          >
            Syllabus &amp; Details &rarr;
          </Link>
        </div>

        {isCourse ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onApplyClick && onApplyClick(internship, 'course')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-violet text-white font-bold text-xs hover:bg-brand-violet-dark transition-colors shadow-2xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Enroll in Course (₹899)</span>
            </button>
            <Link to={`/careers/internships/${internship.id}/apply?type=course`}>
              <Button variant="ghost" size="sm" className="text-xs">
                Direct Apply
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onApplyClick && onApplyClick(internship, 'paid_internship')}
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-brand-violet text-white font-bold text-xs hover:bg-brand-violet-dark transition-colors shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-200" />
              <span>Paid (₹1,299)</span>
            </button>
            <button
              type="button"
              onClick={() => onApplyClick && onApplyClick(internship, 'unpaid_internship')}
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-800 font-bold text-xs hover:bg-gray-50 transition-colors shadow-2xs"
            >
              <span>Unpaid Internship</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InternshipCard;
