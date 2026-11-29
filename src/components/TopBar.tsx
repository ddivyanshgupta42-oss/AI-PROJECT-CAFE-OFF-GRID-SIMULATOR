import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Printer } from 'lucide-react';

interface TopBarProps {
  onPrintPdf: () => void;
  onDownloadHtml: () => void;
}

export function TopBar({ onPrintPdf, onDownloadHtml }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#A7B9A5]/45 bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="shrink-0 whitespace-nowrap text-base font-extrabold tracking-tight text-[#234638] sm:text-lg"
        >
          AE-1 | The Off-Grid Café
        </a>

        {/* Zone 2: 4 concise single-line section links */}
        <nav
          aria-label="Simulation steps"
          className="hidden items-center gap-7 text-sm font-medium text-[#64748B] md:flex"
        >
          <a
            href="#location-environment"
            className="shrink-0 whitespace-nowrap transition-colors duration-200 hover:text-[#234638] hover:underline hover:underline-offset-4"
          >
            Environment
          </a>
          <a
            href="#energy-audit"
            className="shrink-0 whitespace-nowrap transition-colors duration-200 hover:text-[#234638] hover:underline hover:underline-offset-4"
          >
            Energy Audit
          </a>
          <a
            href="#hardware-board"
            className="shrink-0 whitespace-nowrap transition-colors duration-200 hover:text-[#234638] hover:underline hover:underline-offset-4"
          >
            Hardware
          </a>
          <a
            href="#investor-dashboard"
            className="shrink-0 whitespace-nowrap transition-colors duration-200 hover:text-[#234638] hover:underline hover:underline-offset-4"
          >
            10-Year Model
          </a>
        </nav>

        {/* Zone 3: Single primary action with export menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#234638] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors duration-200 hover:bg-[#1B372C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234638]"
          >
            <span>Export Report</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-64 rounded-xl border border-[#A7B9A5]/60 bg-[#FFFFFF] p-1.5 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onPrintPdf();
                }}
                className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-200 hover:bg-[#F7F5EF]"
              >
                <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[#234638]" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">Print / Save PDF Report</div>
                  <div className="text-xs text-[#64748B]">
                    A4 investor dossier with equipment audit &amp; charts
                  </div>
                </div>
              </button>

              <div className="my-1 border-t border-[#A7B9A5]/30" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onDownloadHtml();
                }}
                className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-200 hover:bg-[#F7F5EF]"
              >
                <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#234638]" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-[#1A1A1A]">Download Standalone HTML</div>
                  <div className="text-xs text-[#64748B]">
                    Single-file scroll-down simulator with current setup
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
