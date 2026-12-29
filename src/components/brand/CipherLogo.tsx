/** Dấu hiệu: dấu mộc đỏ dùng để đánh số chứng cứ. */
export function CipherMark() {
  return (
    <span className="evidence-marker" aria-hidden="true">
      C
    </span>
  );
}

export function CipherLogo() {
  return (
    <span className="inline-flex items-center gap-3">
      <CipherMark />
      <span className="font-display text-2xl leading-8 font-bold text-ink-primary">Cipher</span>
    </span>
  );
}
