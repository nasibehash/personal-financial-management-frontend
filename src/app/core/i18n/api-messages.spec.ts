import { describe, expect, it } from 'vitest';
import { translateApiMessage } from './api-messages';

describe('translateApiMessage', () => {
  it('translates known backend messages to Persian', () => {
    expect(translateApiMessage('Insufficient funds for this withdrawal.', 'fa')).toBe(
      'موجودی حساب برای این برداشت کافی نیست.',
    );
  });

  it('translates validator patterns including property names', () => {
    expect(translateApiMessage("'Account Name' must not be empty.", 'fa')).toBe(
      'نام حساب نباید خالی باشد.',
    );
    expect(
      translateApiMessage(
        "The length of 'Password' must be at least 8 characters. You entered 3 characters.",
        'fa',
      ),
    ).toBe('رمز عبور باید حداقل ۸ کاراکتر باشد.');
    expect(translateApiMessage('Source account does not match the transaction.', 'fa')).toContain(
      'مبدأ',
    );
  });

  it('keeps unknown messages and English untouched', () => {
    expect(translateApiMessage('Something new.', 'fa')).toBe('Something new.');
    expect(translateApiMessage('Insufficient funds for this withdrawal.', 'en')).toBe(
      'Insufficient funds for this withdrawal.',
    );
  });
});
