import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'fmtDate', standalone: true })
export class FmtDatePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  }
}

@Pipe({ name: 'classBadgeClass', standalone: true })
export class ClassBadgeClassPipe implements PipeTransform {
  transform(level: string | null | undefined): string {
    const l = (level ?? '').toLowerCase();
    if (l.includes('top secret') && l.includes('sci')) return 'badge badge-sci';
    if (l.includes('top secret')) return 'badge badge-ts';
    if (l.includes('q')) return 'badge badge-q';
    if (l.includes('l')) return 'badge badge-l';
    if (l.includes('secret')) return 'badge badge-s';
    return 'badge badge-sci';
  }
}
