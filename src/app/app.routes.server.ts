import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'comprar',
    renderMode: RenderMode.Client
  },
  {
    path: 'cancelar-cuenta',
    renderMode: RenderMode.Client
  },
  {
    path: 'logout',
    renderMode: RenderMode.Client
  },
  {
    path: 'mi-taquilla',
    renderMode: RenderMode.Client
  },
  {
    path: 'ver-pagos',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];