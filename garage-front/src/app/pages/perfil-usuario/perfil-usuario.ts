import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Usuario } from '../../modelos/usuario';
import { Publicacion } from '../../modelos/publicacion';
import { UsuariosService } from '../../servicios/usuarios';
import { PublicacionesService } from '../../servicios/publicaciones';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';

@Component({
  imports: [CardPublicacion, DatePipe, FotoPerfilPipe],
  selector: 'app-perfil-usuario',
  styleUrl: '../perfil/perfil.css',
  templateUrl: './perfil-usuario.html',
})
export class PerfilUsuario {

  private ruta = inject(ActivatedRoute);
  private usuariosService = inject(UsuariosService);
  private publicacionesService = inject(PublicacionesService);

  usuario = signal<Usuario | null>(null);
  publicaciones = signal<Publicacion[]>([]);
  idUsuario = '';

  ngOnInit() {
    this.idUsuario = this.ruta.snapshot.paramMap.get('id')!;
    this.usuariosService.traerUsuario(this.idUsuario).subscribe((usuario) => this.usuario.set(usuario));
    this.traerPublicaciones();
  }

  traerPublicaciones() {
    this.publicacionesService.traer('fecha', 0, 3, this.idUsuario).subscribe((resultado) => {
      this.publicaciones.set(resultado.publicaciones);
    });
  }
}