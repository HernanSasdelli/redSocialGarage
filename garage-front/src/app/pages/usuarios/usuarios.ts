import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsuariosService } from '../../servicios/usuarios';
import { Auth } from '../../servicios/auth';

import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';
import { Usuario } from '../../modelos/usuario';

@Component({
  imports: [RouterLink, FotoPerfilPipe],
  selector: 'app-usuarios',
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {

  private usuariosService = inject(UsuariosService);
  private auth = inject(Auth);

  usuarios = signal<Usuario[]>([]);

  ngOnInit() {
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.usuariosService.traerUsuarios().subscribe(lista => this.usuarios.set(lista));
  }

  esYo(id: string) {
    return this.auth.usuarioActual()?._id === id;
  }

  btnDeshabilitarUsuario(id: string) {
    this.usuariosService.deshabilitarUsuario(id).subscribe(() => this.cargarUsuarios());
  }

  btnHabilitarUsuario(id: string) {
    this.usuariosService.habilitarUsuario(id).subscribe(() => this.cargarUsuarios());
  }
}