import { inject, Injectable } from '@angular/core';

import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

import { Publicacion, Resultado, ResultadoCompartidas } from '../modelos/publicacion';

@Injectable({providedIn:'root'})

export class PublicacionesService {

  //Propiedades
  private http = inject(HttpClient);

                         //Metodos

  //Crear publicacion (ahora es form data por la foto)
  crear(titulo: string, descripcion: string,  imagen: File | null) {
    const datos = new FormData();
    datos.append('titulo', titulo);
    datos.append('descripcion', descripcion);
   // datos.append('autor', autor);
    if (imagen) {
      datos.append('imagen', imagen);
    }
    return this.http.post(environment.apiUrl + '/publicaciones', datos);
  }
  /*5372
  traerTodas() {
    return this.http.get<Publicacion[]>(environment.apiUrl + '/publicaciones');
  }*/

  //este es el traer todas.. con limit y offset  en orden
  traer(orden: string, offset: number, limit: number, autor?: string) {
    let direccion = environment.apiUrl + '/publicaciones?orden=' + orden + '&offset=' + offset + '&limit=' + limit;
    if (autor) {
      direccion = direccion + '&autor=' + autor;
    }
    return this.http.get<Resultado>(direccion);
  }



  darMeGusta(idPublicacion: string) {
   return this.http.post<Publicacion>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/me-gusta', {});

  }

  sacarMeGusta(idPublicacion: string) {
    return this.http.delete<Publicacion>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/me-gusta/');
  }

    //guardadas
  guardarPublicacion(idPublicacion: string) {
    return this.http.post<Publicacion>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/guardar', {});
  }

  quitarDeGuardados(idPublicacion: string) {
    return this.http.post<Publicacion>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/quitar-guardado', {});
  }
//ya no chequea, lo confirma en la card en el primer pedido
  /*estaGuardada(idPublicacion: string) {
    return this.http.get<{ guardada: boolean }>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/guardada');
  }*/

  traerPubliGuardadas(offset: number, limit: number) {
    return this.http.get<Resultado>(environment.apiUrl + '/publicaciones/guardadas?offset=' +
    offset + '&limit=' + limit);
  }

  //compartidas
  compartirPublicacion(idPublicacion: string, enviadoA: string) {
    return this.http.post<Publicacion>(environment.apiUrl + '/publicaciones/' +
    idPublicacion + '/compartir', {enviadoA: enviadoA});
  }

  traerPubliCompartidas(offset: number, limit: number) {
    return this.http.get<ResultadoCompartidas>(environment.apiUrl + '/publicaciones/compartidas?offset=' +
    offset + '&limit=' + limit);
  }




  ///Manejo de mis publicaciones
  borrar(idPublicacion: string) {
    return this.http.delete(environment.apiUrl + '/publicaciones/' + idPublicacion);
  }
  

  traerUnaPublicacion(id: string) {
    return this.http.get<Publicacion>(environment.apiUrl + '/publicaciones/' + id);
  }




}
