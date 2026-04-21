import { Routes } from '@angular/router';
import { ComprarComponent } from './components/comprar-component/comprar-component';
import { EspectaculoComponent } from './components/espectaculo-component/espectaculo-component';
import { InicioComponent } from './components/inicio-component/inicio-component';
import { LoginComponent } from './components/login-component/login-component';
import { RegisterComponent } from './components/register-component/register-component';

export const routes: Routes = [
    {path: "", component: InicioComponent},
    {path: "espectaculos", component: EspectaculoComponent},
    {path: "comprar", component: ComprarComponent},
    {path: "login", component: LoginComponent},
    {path: "register", component: RegisterComponent},
];