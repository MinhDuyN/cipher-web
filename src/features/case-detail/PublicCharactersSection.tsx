import { DocumentaryPlaceholder } from '@/components/ui/DocumentaryPlaceholder';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { PublicCharacterProfile } from '@/types/case';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';

interface PublicCharactersSectionProps {
  characters: PublicCharacterProfile[];
}

export function PublicCharactersSection({ characters }: PublicCharactersSectionProps) {
  if (characters.length === 0) {
    return null;
  }

  return (
    <section className="space-y-8">
      <SectionHeader
        index="02"
        eyebrow="Nhân vật liên quan"
        title="Nhân vật công khai trong hồ sơ"
        description="Danh sách 6 hồ sơ nhân vật ở mức thông tin được phép công khai trước khi bắt đầu điều tra. Chi tiết lời khai và quan hệ ẩn chỉ mở trong quá trình chơi."
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {characters.map((character) => (
          <article
            key={character.id}
            className="flex flex-col overflow-hidden rounded-lg border border-hairline bg-charcoal"
          >
            <DocumentaryPlaceholder
              code={character.code}
              label={character.assetNote}
              badgeLabel="Chân dung sẽ được cập nhật"
              variant="portrait"
              overlayLabel={character.publicRole === 'Cán bộ điều tra' ? 'CÁN BỘ ĐIỀU TRA' : undefined}
              assetUrl={
                (character.portraitAsset
                  ? getValidatedAssetDeliveryUrl(character.portraitAsset)
                  : null) ?? character.portraitAssetUrl ?? undefined
              }
            />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] tracking-[0.16em] text-brass uppercase">
                  {character.code}
                </span>
                {character.isCanonPendingSync && (
                  <span className="rounded border border-hairline bg-obsidian px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    Hồ sơ đang hoàn thiện
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 font-serif text-lg font-semibold text-ink-primary">
                {character.displayName}
              </h3>
              <p className="mt-1 text-xs font-medium text-ink-muted">{character.publicRole}</p>
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                {character.publicNote}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
