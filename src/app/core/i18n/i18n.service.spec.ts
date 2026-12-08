import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { en } from './en';
import { fa } from './fa';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  it('translates with parameters', () => {
    const service = TestBed.inject(I18nService);
    service.lang.set('en');
    expect(service.t('dashboard.morning', { name: 'Sara' })).toBe('Good morning, Sara');
    service.lang.set('fa');
    expect(service.t('dashboard.morning', { name: 'سارا' })).toContain('سارا');
  });

  it('falls back to the key when a translation is missing', () => {
    const service = TestBed.inject(I18nService);
    expect(service.t('does.not.exist')).toBe('does.not.exist');
  });

  it('switches document direction with the language', () => {
    const service = TestBed.inject(I18nService);
    service.lang.set('fa');
    TestBed.tick();
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    service.lang.set('en');
    TestBed.tick();
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
  });

  it('keeps both dictionaries in sync', () => {
    expect(Object.keys(fa).sort()).toEqual(Object.keys(en).sort());
  });
});
