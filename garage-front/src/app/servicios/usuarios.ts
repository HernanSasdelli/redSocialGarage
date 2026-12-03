import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Usuario } from '../modelos/usuario';


@Injectable({providedIn:'root'})

export class UsuariosService {

  private http = inject(HttpClient);

  traerUsuarios() {
    return this.http.get<Usuario[]>(environment.apiUrl + '/usuarios');
  }

  traerUsuario(id: string) {
    return this.http.get<Usuario>(environment.apiUrl + '/usuarios/' + id);
  }

  crearUsuario(datos: FormData) {
    return this.http.post(environment.apiUrl + '/usuarios', datos);
  }

  deshabilitarUsuario(id: string) {
    return this.http.delete(environment.apiUrl + '/usuarios/' + id);
  }

  habilitarUsuario(id: string) {
    return this.http.post(environment.apiUrl + '/usuarios/' + id + '/habilitar', {});
  }

  actualizarPerfil(datos: FormData) {
    return this.http.put(environment.apiUrl + '/usuarios/perfil', datos);
  }
}