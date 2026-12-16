import { Routes } from '@angular/router';

import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { salidaGuard } from './guards/salida-guard';

export const routes: Routes = [
     { path: '', loadComponent: () => import('./pages/cargando/cargando').then(m => m.Cargando) },
     { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.Login) },
     { path: 'registro', loadComponent: () => import('./pages/registro/registro').then(m => m.Registro), canDeactivate: [salidaGuard] },
     { path: 'garage', loadComponent: () => import('./layout/layout').then(m => m.Layout),
          canActivate: [authGuard],
          children: [
               { path: 'publicacion/:id', loadComponent: () => import('./pages/ver-publicacion/ver-publicacion').then(m => m.VerPublicacion) },
               { path: 'perfil', loadComponent: () => import('./pages/perfil/perfil').then(m => m.Perfil), canDeactivate: [salidaGuard] },
               { path: 'usuario/:id', loadComponent: () => import('./pages/perfil-usuario/perfil-usuario').then(m => m.PerfilUsuario) },
               { path: 'publicar', loadComponent: () => import('./pages/crear-publicacion/crear-publicacion').then(m => m.CrearPublicacion), canDeactivate: [salidaGuard] },
               { path: 'publicaciones', loadComponent: () => import('./pages/publicaciones/publicaciones').then(m => m.Publicaciones) },
               { path: 'guardadas', loadComponent: () => import('./pages/guardadas/guardadas').then(m => m.Guardadas) },
               { path: 'compartidas', loadComponent: () => import('./pages/compartidas/compartidas').then(m => m.Compartidas) },
               { path: 'notificaciones', loadComponent: () => import('./pages/no-encontrada/no-encontrada').then(m => m.NoEncontrada) },
               { path: 'actividad', loadComponent: () => import('./pages/no-encontrada/no-encontrada').then(m => m.NoEncontrada) },
               { path: 'usuarios', loadComponent: () => import('./pages/usuarios/usuarios').then(m => m.Usuarios), canActivate: [adminGuard] },
               { path: 'usuarios/nuevo', loadComponent: () => import('./pages/nuevo-usuario/nuevo-usuario').then(m => m.NuevoUsuario), canActivate: [adminGuard], canDeactivate: [salidaGuard] },
               { path: 'estadisticas', loadComponent: () => import('./pages/estadisticas/estadisticas').then(m => m.Estadisticas), canActivate: [adminGuard] }
          ],
     },

     { path: '**', loadComponent: () => import('./pages/no-encontrada/no-encontrada').then(m => m.NoEncontrada) }
];