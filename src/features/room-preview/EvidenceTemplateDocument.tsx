import { useMemo } from 'react';
import type { PlayerAssetRef } from '@/types/domain';
import { getValidatedAssetDeliveryUrl } from '@/validation/playerAssetValidator';
import { FloorPlan } from './evidence-templates/FloorPlan';
import { HandwrittenNotes } from './evidence-templates/HandwrittenNotes';
import {
  HighlightContext,
  HighlightPage,
  ht,
  type HighlightContextValue,
} from './evidence-templates/highlight';
import type { HighlightEntry } from './detectiveWorkspaceUtils';
import { AudioVideoTranscript, CameraFrames, Photo } from './evidence-templates/Media';
import { Chat, EmailDocument, SmsLog } from './evidence-templates/Messages';
import { Newspaper } from './evidence-templates/Newspaper';
import { PagedDocument, type Page } from './evidence-templates/PagedDocument';
import { BankStatement, SystemLog } from './evidence-templates/Records';
import { Spreadsheet } from './evidence-templates/Spreadsheet';
import { Testimony } from './evidence-templates/Testimony';

interface TemplateItem {
  code?: string;
  template?: string;
  templateData?: any;
  assets?: readonly PlayerAssetRef[];
}

interface TemplateProps {
  item: TemplateItem;
  assetUrl?: string | null;
  activePage?: number | null;
  expandedFrames?: boolean;
}

/** Chọn khung hiển thị theo tên `mau-*`; mọi mẫu khác dùng `data.pages`. */
function TemplateBody({ item, assetUrl, activePage = null, expandedFrames }: TemplateProps) {
  const data = item.templateData;
  if (!data) return null;
  const assets = item.assets ?? [];

  const parts = [data.parts, data.data?.parts].find(Array.isArray);
  if (parts) {
    return <TemplateParts {...{ item, assetUrl, activePage, expandedFrames, parts }} />;
  }

  switch (item.template) {
    case 'mau-bien-ban-loi-khai':
      return <Testimony data={data} activePage={activePage} />;
    case 'mau-nhat-ky-he-thong':
      return <SystemLog data={data} />;
    case 'mau-anh-hien-truong':
      return <Photo data={data.data ?? data} assetUrl={assetUrl} />;
    case 'mau-camera-giam-sat':
      return (
        <CameraFrames
          data={data}
          assets={assets}
          activePage={activePage}
          expandedFrames={expandedFrames}
        />
      );
    case 'mau-tin-nhan-chat':
      return <Chat data={data} assets={assets} />;
    case 'mau-cuoc-goi-sms':
      return <SmsLog data={data} />;
    case 'mau-ghi-am-video':
      return <AudioVideoTranscript data={data} assets={assets} />;
    case 'mau-sao-ke-ngan-hang':
      return <BankStatement data={data} />;
    case 'mau-thu-tay-so-ghi-chep':
      return <HandwrittenNotes data={data} assets={assets} activePage={activePage} />;
    case 'mau-email':
      return <EmailDocument data={data} activePage={activePage} />;
    case 'mau-so-do-mat-bang':
      return <FloorPlan data={data.data?.plan ?? data.plan} docCode={data.id ?? item.code} />;
    case 'mau-bang-tinh':
      return <Spreadsheet data={data} docCode={data.id ?? item.code} />;
    case 'mau-bai-bao':
      return <Newspaper data={data} assetUrl={assetUrl} docCode={data.id ?? item.code} />;
    default: {
      const pages: unknown[] = data.data?.pages ?? data.pages ?? [];
      const rawFold = data.data?.fold ?? data.fold;
      return (
        <PagedDocument
          template={item.template}
          pages={pages.filter((page): page is Page => Array.isArray(page))}
          activePage={activePage}
          docCode={data.id ?? item.code}
          fold={rawFold === 'half' || rawFold === 'tri' ? rawFold : undefined}
        />
      );
    }
  }
}

function TemplateParts({
  item,
  assetUrl,
  activePage,
  expandedFrames,
  parts,
}: TemplateProps & { parts: any[] }) {
  let photoIndex = 0;
  const entries = parts.map((part, index) => {
    const template: string | undefined = part?.mau ?? item.template;
    // Mỗi phần ảnh lấy một ảnh theo thứ tự; hết ảnh thì báo thiếu, không mượn ảnh của phần khác.
    const isPhoto = template === 'mau-anh-hien-truong';
    const photo = isPhoto ? item.assets?.[photoIndex++] : undefined;
    const partUrl = isPhoto ? (photo ? getValidatedAssetDeliveryUrl(photo) : null) : assetUrl;
    return { part, template, photo, partUrl, index };
  });
  const current = typeof activePage === 'number' ? entries[activePage] : undefined;

  return (
    <div className="space-y-6">
      {(current ? [current] : entries).map(({ part, template, photo, partUrl, index }) => (
        <HighlightPage key={index} index={index}>
          <section className="space-y-3">
            {part?.label && (
              <p className="text-sm font-semibold text-[var(--part-label,var(--color-accent-soft))]">{ht(part.label)}</p>
            )}
            <TemplateBody
              item={{
                code: item.code,
                template,
                templateData: part?.data ?? part,
                assets: photo ? [photo] : item.assets,
              }}
              assetUrl={partUrl}
              expandedFrames={expandedFrames}
            />
          </section>
        </HighlightPage>
      ))}
    </div>
  );
}

export function EvidenceTemplateDocument({
  highlights,
  onRemoveHighlight,
  ...props
}: TemplateProps & {
  highlights?: readonly HighlightEntry[];
  onRemoveHighlight?: (entry: HighlightEntry) => void;
}) {
  const highlightCtx = useMemo<HighlightContextValue>(
    () => ({ entries: highlights ?? [], onRemove: onRemoveHighlight }),
    [highlights, onRemoveHighlight],
  );
  if (!props.item.templateData) return null;
  return (
    <HighlightContext.Provider value={highlightCtx}>
      <TemplateBody {...props} />
    </HighlightContext.Provider>
  );
}
