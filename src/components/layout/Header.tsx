import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { SectionId } from '../../types';

interface HeaderProps {
  onNavigate: (section: SectionId) => void;
  onQuickOmikuji: () => void;
}

const NAV_ITEMS: Array<{ id: SectionId; label: string }> = [
  { id: 'omikuji', label: 'おみくじ' },
  { id: 'lottery', label: '年賀くじ' },
  { id: 'countdown', label: '2028年' },
  { id: 'gift-tax', label: '贈与税' },
  { id: 'kakizome', label: '書き初め' },
];

export function Header({ onNavigate, onQuickOmikuji }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF8F3]/95 backdrop-blur-sm border-b border-[#E2DBD0]">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#greeting"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('greeting');
          }}
          className="font-serif-jp text-lg font-bold tracking-[0.08em] text-[#1C1917] whitespace-nowrap shrink-0 hover:text-[#991B1B] transition-colors"
        >
          AKEOME
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="主な案内"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#1C1917] border-b border-transparent hover:border-[#991B1B] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onQuickOmikuji();
            }}
            className="px-4 py-2 text-xs font-medium bg-[#991B1B] text-[#FBF8F3] rounded-[3px] hover:bg-[#7F1D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            おみくじを引く
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'メニューを閉じる' : 'メニューを開く'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1917] border border-[#E2DBD0] rounded-[3px] bg-white hover:bg-[#F3EEE5] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="モバイル案内"
          className="md:hidden border-t border-[#E2DBD0] bg-[#FBF8F3] px-5 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="py-2.5 px-2 text-sm font-medium text-[#1C1917] border-b border-[#E2DBD0]/60 last:border-b-0 hover:text-[#991B1B] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
