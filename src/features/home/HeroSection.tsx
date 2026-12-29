export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-[1320px] gap-x-12 gap-y-6 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end lg:px-8">
      <h1 className="font-display text-[40px] leading-[1.12] font-bold text-balance text-ink-primary sm:text-[64px]">
        <span className="inline-block">Đọc kỹ.</span> <span className="inline-block">Ghép dữ kiện.</span>{' '}
        <span className="inline-block">Tìm ra sự thật.</span>
      </h1>
      <p className="max-w-[52ch] text-lg leading-8 text-ink-secondary">
        Mỗi vụ án là một tập hồ sơ. Bạn đọc tài liệu, đối chiếu lời khai và dùng chứng cứ để trả lời.
      </p>
    </section>
  );
}
