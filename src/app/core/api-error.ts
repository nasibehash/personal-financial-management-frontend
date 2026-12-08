import { HttpErrorResponse } from '@angular/common/http';
import { translateApiMessage } from './i18n/api-messages';
import { I18nService } from './i18n/i18n.service';

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export function describeError(error: unknown, i18n: I18nService): string {
  if (!(error instanceof HttpErrorResponse)) {
    return i18n.t('error.generic');
  }
  if (error.status === 0) {
    return i18n.t('error.network');
  }
  const problem = error.error as ProblemDetails | null;
  if (problem?.errors) {
    const messages = Object.values(problem.errors).flat();
    if (messages.length > 0) {
      return messages.map((message) => translateApiMessage(message, i18n.lang())).join(' ');
    }
  }
  if (problem?.detail) {
    return translateApiMessage(problem.detail, i18n.lang());
  }
  if (problem?.title) {
    return translateApiMessage(problem.title, i18n.lang());
  }
  if (error.status === 401) {
    return i18n.t('error.session');
  }
  return i18n.t('error.generic');
}
