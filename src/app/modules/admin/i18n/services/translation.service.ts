import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '../../../../../environments/environment.local';

@Service()
export class TranslationService {
  private readonly _http$ = inject(HttpClient);
  private readonly _url$ = environment.urlAdmin;
  private readonly _resource$ = 'translations';
}
