import { Routes } from '@angular/router';

export default [
  {
    path: 'languages',
    loadComponent: () => import('./languages/languages.component').then((m) => m.LanguagesComponent),
  },
  {
    path: 'translations',
    loadComponent: () => import('./translations/translations.component').then((m) => m.TranslationsComponent),
  },
  {
    path: '',
    redirectTo: 'languages',
    pathMatch: 'full',
  },
] as Routes;
