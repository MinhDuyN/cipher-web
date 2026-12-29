import { Link } from 'react-router-dom';
import { CipherLogo } from '@/components/brand/CipherLogo';

const LINK_CLASS =
  'inline-flex min-h-11 items-center text-sm text-ink-secondary hover:text-ink-primary';

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-charcoal">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <CipherLogo />
          <p className="mt-2 text-xs text-ink-muted">© {new Date().getFullYear()} Cipher</p>
        </div>
        <nav aria-label="Liên kết cuối trang" className="flex flex-wrap gap-x-6">
          <Link to="/" className={LINK_CLASS}>
            Trang chủ
          </Link>
          <Link to="/cases" className={LINK_CLASS}>
            Danh mục vụ án
          </Link>
          <Link to="/#how-to-play" className={LINK_CLASS}>
            Cách chơi
          </Link>
        </nav>
      </div>
    </footer>
  );
}
