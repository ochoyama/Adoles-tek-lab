import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppView = 'home' | 'assessment' | 'admin';

interface NavbarProps {
  activeView: AppView;
  isAdmin: boolean;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateAssessment: () => void;
  onNavigateAdmin: () => void;
}

export function Navbar({
  activeView,
  isAdmin,
  onNavigateHome,
  onNavigateAssessment,
  onNavigateAdmin,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleHomeLink = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  const handleAssessmentClick = () => {
    setMobileMenuOpen(false);
    onNavigateAssessment();
  };

  const handleAdminClick = () => {
    setMobileMenuOpen(false);
    onNavigateAdmin();
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleHomeLink()}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 rounded-sm cursor-pointer"
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-9 h-9 shrink-0"
          >
            <defs>
              <linearGradient id="atl-badge-bg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
              <linearGradient id="atl-accent" x1="6" y1="28" x2="30" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#60A5FA" />
              </linearGradient>
            </defs>
            <rect
              x="1"
              y="1"
              width="34"
              height="34"
              rx="8"
              fill="url(#atl-badge-bg)"
              stroke="#38BDF8"
              strokeOpacity="0.45"
              strokeWidth="1.25"
            />
            <path
              d="M6.25 23.5L9.75 11.5L13.25 23.5"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M7.6 19.75H11.9" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
            <path
              d="M14.75 11.5H22.25M18.5 11.5V23.5"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M24.75 11.5V23.5H30"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.5 27.75H29.75"
              stroke="url(#atl-accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeOpacity="0.9"
            />
          </svg>
          <span>Adoles tek Lab</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => handleHomeLink()}
            className={`hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer ${
              activeView === 'home'
                ? 'text-white underline decoration-cyan-400 underline-offset-8'
                : 'hover:underline underline-offset-8'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleHomeLink('what-we-do')}
            className="hover:text-white hover:underline underline-offset-8 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            What We Do
          </button>
          <button
            type="button"
            onClick={() => handleHomeLink('tracks')}
            className="hover:text-white hover:underline underline-offset-8 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Tracks
          </button>
          <button
            type="button"
            onClick={() => handleHomeLink('testimonials')}
            className="hover:text-white hover:underline underline-offset-8 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer"
          >
            Testimonials
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={handleAdminClick}
              className={`hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                activeView === 'admin'
                  ? 'text-cyan-300 underline decoration-cyan-400 underline-offset-8'
                  : 'text-cyan-400 hover:underline underline-offset-8'
              }`}
            >
              Admin Leads
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAssessmentClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 cursor-pointer"
          >
            Take Assessment
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-900 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => handleHomeLink()}
              className="py-2 text-left text-sm font-medium text-slate-200 hover:text-white cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleHomeLink('what-we-do')}
              className="py-2 text-left text-sm font-medium text-slate-200 hover:text-white cursor-pointer"
            >
              What We Do
            </button>
            <button
              type="button"
              onClick={() => handleHomeLink('tracks')}
              className="py-2 text-left text-sm font-medium text-slate-200 hover:text-white cursor-pointer"
            >
              Tracks
            </button>
            <button
              type="button"
              onClick={() => handleHomeLink('testimonials')}
              className="py-2 text-left text-sm font-medium text-slate-200 hover:text-white cursor-pointer"
            >
              Testimonials
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={handleAdminClick}
                className="py-2 text-left text-sm font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                Admin Leads
              </button>
            )}
          </nav>
          <button
            type="button"
            onClick={handleAssessmentClick}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all min-h-[44px] cursor-pointer"
          >
            Take Assessment
          </button>
        </div>
      )}
    </header>
  );
}
