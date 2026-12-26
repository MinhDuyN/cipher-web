import type { UnlockedPlayerEvidenceDTO } from '@/types/domain';
import { EvidenceTemplateDocument } from './EvidenceTemplateDocument';
import { PAPER_CLASS, PreviewContext } from './evidence-templates/paper';

const PREVIEW_WIDTH = 212;
const PREVIEW_MAX_HEIGHT = 268;
const PHONE_PREVIEW_WIDTH = 164;
const PHONE_WIDTH = 360;

export const isPhoneTemplate = (template?: string) =>
  template === 'mau-tin-nhan-chat' || template === 'mau-cuoc-goi-sms';

/** Bề rộng thật của tờ giấy trước khi thu nhỏ. Mẫu hẹp giữ bề rộng riêng để không bị nhỏ quá. */
const DOCUMENT_WIDTH: Record<string, number> = {
  'mau-hoa-don-bien-nhan': 440,
  'mau-ghi-am-video': 520,
};

/** Trang đầu của chính tài liệu đó, thu nhỏ. Chỉ để nhìn: không bấm, không tiêu điểm, không tải tệp ghi. */
export function DocumentPreview({
  item,
  size,
}: {
  item: UnlockedPlayerEvidenceDTO;
  /** Khung cố định cho danh sách; bỏ trống thì dùng cỡ thẻ trên bảng. */
  size?: { width: number; height: number };
}) {
  const isPhone = isPhoneTemplate(item.template);
  const width = isPhone ? PHONE_WIDTH : (DOCUMENT_WIDTH[item.template ?? ''] ?? 660);
  const previewWidth = size?.width ?? (isPhone ? PHONE_PREVIEW_WIDTH : PREVIEW_WIDTH);

  return (
    <div
      inert
      aria-hidden="true"
      className="ev-preview"
      style={{ width: previewWidth, height: size?.height, maxHeight: size?.height ?? PREVIEW_MAX_HEIGHT }}
    >
      <div style={{ width, zoom: previewWidth / width }}>
        {item.templateData ? (
          <PreviewContext.Provider value={true}>
            <EvidenceTemplateDocument
              item={{
                ...item,
                assets: item.template === 'mau-ghi-am-video' ? [] : item.assets,
              }}
              activePage={0}
            />
          </PreviewContext.Provider>
        ) : (
          <div className={PAPER_CLASS}>
            <p className="font-bold">{item.title}</p>
            <p className="mt-4 whitespace-pre-line">{item.contentMarkdown || item.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
