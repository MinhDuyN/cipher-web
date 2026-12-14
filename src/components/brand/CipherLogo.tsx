interface CipherLogoProps { compact?: boolean; }

export function CipherLogo({ compact = false }: CipherLogoProps) {
  return <span className="group inline-flex items-center gap-3" aria-label="Cipher"><span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-brass/70 bg-charcoal font-mono text-sm font-bold text-brass shadow-[0_0_18px_rgba(201,157,92,0.12)]"><span className="absolute inset-x-1 top-1 h-px bg-brass/50" aria-hidden="true" />C<span className="text-ink-muted">/</span></span>{!compact && <span className="flex flex-col"><span className="font-mono text-sm font-semibold tracking-[0.24em] text-ink-primary">CIPHER</span><span className="text-[10px] tracking-[0.14em] text-ink-muted uppercase">Kho hồ sơ điều tra</span></span>}</span>;
}
