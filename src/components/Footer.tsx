interface FooterProps {
  isAdmin: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateAssessment: () => void;
  onNavigateAdmin: () => void;
}

export function Footer({
  isAdmin,
  onNavigateHome,
  onNavigateAssessment,
  onNavigateAdmin,
}: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-400 py-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-base font-bold text-white tracking-tight">Adoles tek Lab</p>
          <p className="text-xs text-slate-400 mt-1">
            Frontend · Backend · Fullstack Engineering Academy
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => onNavigateHome()}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('what-we-do')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            What We Do
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('tracks')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Tracks
          </button>
          <button
            type="button"
            onClick={onNavigateAssessment}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Take Assessment
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Admin Leads
            </button>
          )}
        </nav>

        <div className="text-xs text-slate-400">
          <a href="mailto:admissions@adolesteklab.com" className="hover:text-white transition-colors">
            admissions@adolesteklab.com
          </a>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>© {new Date().getFullYear()} Adoles tek Lab</span>
        </div>
      </div>
    </footer>
  );
}
