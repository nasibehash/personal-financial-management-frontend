import { HttpEventType, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { ClockService } from './clock.service';

export const clockInterceptor: HttpInterceptorFn = (request, next) => {
  const clock = inject(ClockService);
  return next(request).pipe(
    tap((event) => {
      if (event.type === HttpEventType.Response) {
        clock.sync(event.headers.get('Date'));
      }
    }),
  );
};
