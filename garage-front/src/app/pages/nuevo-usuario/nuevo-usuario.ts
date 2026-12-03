import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuariosService } from '../../servicios/usuarios';
import { FormUsuario } from '../../componentes/form-usuario/form-usuario';
import { Alerta } from '../../directivas/alerta';

import { Modal } from '../../componentes/modal/modal';

@Component({
  imports: [RouterLink, FormUsuario, Alerta, Modal],
  selector: 'app-nuevo-usuario',
  styleUrl: './nuevo-usuario.css',
  templateUrl: './nuevo-usuario.html',
})
export class NuevoUsuario {

  private usuariosService = inject(UsuariosService);
  private router = inject(Router);

  mensajeError = signal('');
  escribio = signal(false);
  creado = signal(false);

  recibirDatos(datos: FormData) {
    this.mensajeError.set('');
    this.usuariosService.crearUsuario(datos).subscribe({
      //next: () => this.router.navigate(['/garage/usuarios']),
      next: () => this.usuarioCreado(),
      error: (error) => this.mostrarError(error)
    });
  }

  mostrarError(error: HttpErrorResponse) {
    if (error.status === 409) {
      this.mensajeError.set(error.error.message);
    } else if (error.status === 400) {
      this.mensajeError.set(error.error.message.join(', '));
    } else {
      this.mensajeError.set('No se pudo crear el usuario');
    }
  }


  //para reutilizar el modal de registro exitoso
  usuarioCreado() {
    this.creado.set(true);
  }

  irAUsuarios() {
    this.router.navigate(['/garage/usuarios']);
  }

  alEscribir() {
    this.mensajeError.set('');
    this.escribio.set(true);
  }

  hayCambios() {
    return this.escribio() && !this.creado();
  }
  
}