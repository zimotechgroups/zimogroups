import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';
import { Container } from '../components/common/Container';
import { Button } from '../components/common/Button';
import { SEO } from '../components/common/SEO';

export const NotFound: React.FC = () => {
  return (
    <div className="py-20 sm:py-28">
      <SEO
        title="404 - Page Not Found | ZIMO Groups"
        description="The requested page could not be found on the ZIMO Groups corporate portal."
        noIndex={true}
      />
      <Container size="sm" className="text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-violet-surface text-brand-violet flex items-center justify-center mx-auto shadow-subtle border border-brand-violet-border">
          <FileQuestion className="w-9 h-9" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-violet">
            404 Error
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-charcoal-dark tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-brand-charcoal-muted max-w-md mx-auto leading-relaxed">
            The page you are looking for does not exist, has been relocated, or is temporarily restricted.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm-wide:flex-row items-center justify-center gap-3">
          <Link to="/" className="w-full sm-wide:w-auto">
            <Button variant="primary" size="md" fullWidth className="sm-wide:w-auto" leftIcon={<Home className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full sm-wide:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-brand-charcoal hover:text-brand-violet rounded-lg border border-slate-200 sm-wide:border-transparent"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
      </Container>
    </div>
  );
};

export default NotFound;

