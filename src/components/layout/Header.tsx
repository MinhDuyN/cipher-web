import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { CipherLogo } from '@/components/brand/CipherLogo';
import { Button } from '@/components/ui/Button';

const NAV_ITEMS = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Danh mục vụ án', to: '/cases' },
  { label: 'Cách chơi', to: '/#how-to-play' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();

  const renderLinks = () =>
    NAV_ITEMS.map(({ label, to }) => {
      const current = pathname + hash === to;
      return (
        <Link
          key={to}
          to={to}
          onClick={() => setMenuOpen(false)}
          aria-current={current ? 'page' : undefined}
          className={`inline-flex min-h-11 items-center text-[15px] font-medium transition-colors ${
            current
              ? 'text-ink-primary underline decoration-marker decoration-4 underline-offset-8'
              : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          {label}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-20 border-b border-hairline bg-obsidian">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Cipher, về trang chủ">
          <CipherLogo />
        </Link>
        <nav className="hidden gap-6 md:flex" aria-label="Điều hướng chính">
          {renderLinks()}
        </nav>
        <Button
          variant="icon"
          className="-mr-2 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </Button>
      </div>
      {menuOpen && (
        <nav
          id="mobile-nav"
          className="flex flex-col border-t border-hairline bg-charcoal px-4 py-2 md:hidden"
          aria-label="Điều hướng chính"
        >
          {renderLinks()}
        </nav>
      )}
    </header>
  );
}
