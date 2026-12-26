import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChestLock } from '../ChestLock';
import { LockedPhoneDialog } from '../LockedPhoneDialog';

const noop = () => undefined;

describe('lock screens', () => {
  it('shows the chest dial value and lets every wheel turn both ways', () => {
    const markup = renderToStaticMarkup(
      createElement(ChestLock, { value: '0912', hasError: false, opened: false, disabled: false, onChange: noop }),
    );
    expect([...markup.matchAll(/aria-valuenow="(\d)"/g)].map((match) => match[1]).join('')).toBe('0912');
    for (const order of [1, 2, 3, 4]) {
      expect(markup).toContain(`Tăng chữ số thứ ${order}`);
      expect(markup).toContain(`Giảm chữ số thứ ${order}`);
    }
  });

  it('shows the locked phone with its hint and one dot per digit', () => {
    const markup = renderToStaticMarkup(
      createElement(LockedPhoneDialog, {
        code: 'HS-06', title: 'Vật vớt từ bùn', hint: '6 chữ số', value: '12', length: 6,
        error: null, busy: false, opened: false, onChange: noop, onClose: noop,
      }),
    );
    expect(markup).toContain('Mật mã gồm 6 chữ số');
    expect(markup).toContain('6 chữ số');
    expect(markup.match(/h-3\.5 w-3\.5 rounded-full/g)).toHaveLength(6);
    for (let digit = 0; digit <= 9; digit++) expect(markup).toContain(`aria-label="Số ${digit}"`);
  });
});
