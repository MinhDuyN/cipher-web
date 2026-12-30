import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(process.cwd(), 'src');

describe('useEffect', () => {
  // useEffect(() => gì đó()) trả về thứ không phải hàm thì React gọi nó lúc dọn dẹp và sập cả trang;
  // TypeScript không bắt được khi hàm ấy khai là trả về void.
  it('chỉ viết gọn khi trả về hàm dọn dẹp', () => {
    const allowed = /useEffect\(\(\) => (?:\{|\(\) =>|onLayer\?\.\(|\((?:panel \? onLayer|sounding \? playRingSound|dialing \? playRingSound)\()/;
    const wrong = (readdirSync(ROOT, { recursive: true }) as string[])
      .filter((file) => /\.tsx?$/.test(file) && !file.includes('__tests__'))
      .flatMap((file) => readFileSync(join(ROOT, file), 'utf8').split('\n')
        .filter((line) => /useEffect\(\(\) => /.test(line) && !allowed.test(line)).map((line) => `${file}: ${line.trim()}`));
    expect(wrong).toEqual([]);
  });
});
