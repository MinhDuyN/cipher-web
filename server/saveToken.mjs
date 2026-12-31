import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

// Bản lưu gửi cho trình duyệt giữ hộ, để máy chủ mất dữ liệu thì ván vẫn chơi tiếp được.
// Mã hóa có xác thực: người chơi không đọc được (trạng thái có mã đã mở, đáp án đã nộp) và không sửa được điểm.
const PLACEHOLDER = 'replace-with-a-long-random-secret';
const AAD = Buffer.from('cipher-save-v1');

/** Không có khóa cố định thì trả null: khóa tự sinh mất theo máy chủ nên bản lưu cũng vô dụng. */
export function createSaveTokens(secret) {
  if (!secret || secret.length < 32 || secret === PLACEHOLDER) return null;
  const key = Buffer.from(hkdfSync('sha256', secret, '', AAD, 32));
  return {
    seal(session) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, iv).setAAD(AAD);
      const text = Buffer.concat([cipher.update(deflateRawSync(JSON.stringify(session))), cipher.final()]);
      return Buffer.concat([iv, cipher.getAuthTag(), text]).toString('base64url');
    },
    /** Trả { id, caseId, state }, hoặc null nếu bản lưu bị sửa hay tạo bằng khóa khác. */
    open(token) {
      if (typeof token !== 'string') return null;
      const raw = Buffer.from(token, 'base64url');
      if (raw.length < 29) return null;
      try {
        const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12), { authTagLength: 16 }).setAAD(AAD);
        decipher.setAuthTag(raw.subarray(12, 28));
        return JSON.parse(inflateRawSync(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()])).toString('utf8'));
      } catch {
        return null;
      }
    },
  };
}
