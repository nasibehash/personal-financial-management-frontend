import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LogoMark } from './logo-mark';

@Component({
  imports: [LogoMark],
  template: `
    <app-logo-mark [tile]="true" />
    <app-logo-mark />
  `,
})
class Host {}

describe('LogoMark', () => {
  it('gives every instance its own gradient ids', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const ids = Array.from(fixture.nativeElement.querySelectorAll('[id]')).map(
      (element) => (element as Element).id,
    );
    expect(ids.length).toBeGreaterThan(8);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('references only gradients that exist in the same instance', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    for (const svg of Array.from(root.querySelectorAll('svg'))) {
      const own = new Set(Array.from(svg.querySelectorAll('[id]')).map((element) => element.id));
      const used = Array.from(svg.querySelectorAll('[fill^="url(#"], [clip-path^="url(#"]')).map(
        (element) =>
          /url\(#([^)]+)\)/.exec(
            element.getAttribute('fill') ?? element.getAttribute('clip-path') ?? '',
          )?.[1],
      );
      for (const id of used) {
        expect(own.has(id ?? '')).toBe(true);
      }
    }
  });
});
