import { Routes } from '@angular/router';
import { ComprarComponent } from './components/comprar-component/comprar-component';
import { CancelarCuentaComponent } from './components/cancelar-cuenta-component/cancelar-cuenta-component';
import { EspectaculoComponent } from './components/espectaculo-component/espectaculo-component';
import { InicioComponent } from './components/inicio-component/inicio-component';
import { LoginComponent } from './components/login-component/login-component';
import { LogoutComponent } from './components/logout-component/logout-component';
import { HistorialPagosComponent } from './components/historial-pagos-component/historial-pagos-component';
import { RegisterComponent } from './components/register-component/register-component';
import { VerEntradasComponent } from './components/ver-entradas-component/ver-entradas-component';
import { RecuperarPasswordComponent } from './components/recuperar-password-component/recuperar-password.component';
import { ResetPasswordComponent } from './components/reset-password-component/reset-password.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {path: "", component: InicioComponent},
    {path: "espectaculos", component: EspectaculoComponent},
    {path: "comprar", component: ComprarComponent, canActivate: [authGuard]},
    {path: "cancelar-cuenta", component: CancelarCuentaComponent, canActivate: [authGuard]},
    {path: "logout", component: LogoutComponent, canActivate: [authGuard]},
    {path: "mi-taquilla", component: VerEntradasComponent, canActivate: [authGuard]},
    {path: "ver-pagos", component: HistorialPagosComponent, canActivate: [authGuard]},
    {path: "login", component: LoginComponent},
    {path: "register", component: RegisterComponent},
    {path: "recuperar-password", component: RecuperarPasswordComponent},
    {path: "recuperar-password/:token", component: ResetPasswordComponent},
    {path: "**", redirectTo: ""}
];