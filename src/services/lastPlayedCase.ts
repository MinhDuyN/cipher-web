const LAST_PLAYED_CASE_KEY = 'cipher.lastPlayedCaseSlug';
const CASE_SLUG_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export function rememberLastPlayedCaseSlug(slug: string): void {
  if (!CASE_SLUG_PATTERN.test(slug)) {
    throw new Error('Mã hồ sơ vụ án không hợp lệ.');
  }

  try {
    window.sessionStorage.setItem(LAST_PLAYED_CASE_KEY, slug);
  } catch (error) {
    console.error('Không thể lưu hồ sơ vừa chơi để điều hướng quay lại.', error);
  }
}

export function getLastPlayedCaseSlug(): string | null {
  try {
    const slug = window.sessionStorage.getItem(LAST_PLAYED_CASE_KEY);
    return slug && CASE_SLUG_PATTERN.test(slug) ? slug : null;
  } catch (error) {
    console.error('Không thể đọc hồ sơ vừa chơi để điều hướng quay lại.', error);
    return null;
  }
}
