import assert from 'node:assert/strict';
import test from 'node:test';
import { scanContentForRawColors } from './check-ui-tokens';

test('check-ui-tokens: bắt mã hex, rgb, rgba và bỏ qua comment / file nguồn token', () => {
  const src = `
    // Không bắt #FF0000 hoặc rgba(0, 0, 0, 0.5) trong chú thích
    /* Không bắt #123456 trong khối chú thích */
    const okStyle = { color: colors.primary, testID: \`color-\${c}\` };
    const badStyle = { backgroundColor: '#FDECEA', borderColor: 'rgba(255, 255, 255, 0.2)' };
  `;
  const violations = scanContentForRawColors('src/modules/wallets/ui/SampleScreen.tsx', src);
  assert.equal(violations.length, 2);
  assert.equal(violations[0].literal, '#FDECEA');
  assert.equal(violations[1].literal, 'rgba(255, 255, 255, 0.2)');

  assert.equal(scanContentForRawColors('src/shared/theme.ts', src).length, 0);
  assert.equal(scanContentForRawColors('src/core/palette.ts', src).length, 0);
});
