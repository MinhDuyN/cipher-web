import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { CipherLogo } from '@/components/brand/CipherLogo';

const NAV_ITEMS = [{ label: 'Trang chủ', to: '/' }, { label: 'Danh mục vụ án', to: '/cases' }, { label: 'Cách chơi', to: '/#how-to-play' }];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return <header className="sticky top-0 z-40 border-b border-hairline bg-obsidian/90 backdrop-blur-md"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"><Link to="/" className="focus:outline-none" aria-label="Cipher — Trang chủ"><CipherLogo /></Link><nav className="hidden items-center gap-7 md:flex" aria-label="Điều hướng chính">{NAV_ITEMS.map((item) => item.to.includes('#') ? <Link key={item.to} to={item.to} className="text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary">{item.label}</Link> : <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `text-sm font-medium transition-colors ${isActive ? 'text-brass-soft' : 'text-ink-secondary hover:text-ink-primary'}`}>{item.label}</NavLink>)}</nav><button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="inline-flex items-center justify-center rounded border border-hairline bg-charcoal p-2 text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink-primary md:hidden" aria-expanded={mobileMenuOpen} aria-label="Mở menu điều hướng">{mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button></div>{mobileMenuOpen && <div className="border-t border-hairline bg-charcoal md:hidden"><nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Điều hướng di động">{NAV_ITEMS.map((item) => <Link key={item.to} to={item.to} onClick={() => setMobileMenuOpen(false)} className="rounded px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-slate-panel hover:text-ink-primary">{item.label}</Link>)}</nav></div>}</header>;
}
