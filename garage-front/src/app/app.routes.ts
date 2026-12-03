import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';

import { Layout } from './layout/layout';
import { Perfil } from './pages/perfil/perfil';
import { CrearPublicacion } from './pages/crear-publicacion/crear-publicacion';
import { Publicaciones } from './pages/publicaciones/publicaciones';
import { NoEncontrada } from './pages/no-encontrada/no-encontrada';

import { authGuard } from './guards/auth-guard';
import { Cargando } from './pages/cargando/cargando';
import { VerPublicacion } from './pages/ver-publicacion/ver-publicacion';
import { Usuarios } from './pages/usuarios/usuarios';
import { adminGuard } from './guards/admin-guard';

import { NuevoUsuario } from './pages/nuevo-usuario/nuevo-usuario';

import { salidaGuard } from './guards/salida-guard';
import { Estadisticas } from './pages/estadisticas/estadisticas';

import { PerfilUsuario } from './pages/perfil-usuario/perfil-usuario';

export const routes: Routes = [
     { path:'', component: Cargando},
     { path:'login', component: Login},
     { path:'registro', component: Registro, canDeactivate: [salidaGuard]},
     { path: 'garage', component: Layout,
          canActivate: [authGuard],
          children: [
               { path: 'publicacion/:id', component: VerPublicacion },
               { path: 'perfil', component: Perfil, canDeactivate: [salidaGuard] },
               { path: 'usuario/:id', component: PerfilUsuario },
               { path: 'publicar', component: CrearPublicacion, canDeactivate: [salidaGuard] },
               { path: 'publicaciones', component: Publicaciones},
               { path: 'notificaciones', component: NoEncontrada },
               { path: 'actividad', component: NoEncontrada },
               { path: 'usuarios', component: Usuarios, canActivate: [adminGuard] },
               { path: 'usuarios/nuevo', component: NuevoUsuario, canActivate: [adminGuard], canDeactivate: [salidaGuard] },
               { path: 'estadisticas', component: Estadisticas, canActivate: [adminGuard] }
          ],
     },
     




     { path: '**' , component: NoEncontrada }
];
