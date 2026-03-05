import { Routes } from '@angular/router';
import { ComprarComponent } from './components/comprar-component/comprar-component';
import { EspectaculoComponent } from './components/espectaculo-component/espectaculo-component';

export const routes: Routes = [
    {path: "", component: EspectaculoComponent},
    {path: "comprar", component: ComprarComponent},
];