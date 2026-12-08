import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { describeError } from './api-error';
import { I18nService } from './i18n/i18n.service';

describe('describeError', () => {
  function i18n(lang: 'en' | 'fa'): I18nService {
    const service = TestBed.inject(I18nService);
    service.lang.set(lang);
    return service;
  }

  it('joins validation messages', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { errors: { Name: ['Name is required.'], Type: ['Invalid type.'] } },
    });
    expect(describeError(error, i18n('en'))).toBe('Name is required. Invalid type.');
  });

  it('prefers problem detail', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { title: 'Failed', detail: 'Insufficient funds.' },
    });
    expect(describeError(error, i18n('en'))).toBe('Insufficient funds.');
  });

  it('handles network failures', () => {
    expect(describeError(new HttpErrorResponse({ status: 0 }), i18n('en'))).toContain(
      'Unable to reach',
    );
  });

  it('translates network failures to Persian', () => {
    expect(describeError(new HttpErrorResponse({ status: 0 }), i18n('fa'))).toContain('سرور');
  });
});
