import { HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, OperatorFunction, throwError } from 'rxjs';
import { ZodError } from 'zod';

export type ApiError = HttpErrorResponse | ZodError;

export function catchApiError<T>(): OperatorFunction<T, T> {
  return (source: Observable<T>) =>
    source.pipe(
      catchError((error: unknown) => {
        if (error instanceof ZodError) error.issues.forEach((issue) => console.log(issue.message));
        return throwError(() => error);
      }),
    );
}
