import type { PlayerAssetRef, UnlockedPlayerEvidenceDTO } from '@/types/domain';

/** Ảnh đại diện của liên hệ: khớp theo tên gọi, ví dụ "Chị Lệ Nắng Mai" là Hồ Thị Mỹ Lệ. */
export function portraitFor(contact: string, people: readonly UnlockedPlayerEvidenceDTO[]): PlayerAssetRef | undefined {
  const words = contact.replace(/\(.*\)/, '').split(/[^\p{L}]+/u);
  return people.find((person) => {
    const name = person.title.split(' · ')[0]!.trim();
    return contact === name || words.includes(name.split(/\s+/).at(-1)!);
  })?.assets[0];
}
