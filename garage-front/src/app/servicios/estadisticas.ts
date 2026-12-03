import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Dato {
  etiqueta: string;
  cantidad: number;
}

export interface Promedio {
  dias: Dato[];
  promedioTotal: number;
}

@Injectable({providedIn:'root'})

export class EstadisticasService {

  private http = inject(HttpClient);

  publicacionesPorUsuario(desde: string, hasta: string) {
    return this.http.get<Dato[]>(environment.apiUrl + '/estadisticas/publicaciones-por-usuario?desde=' + desde + '&hasta=' + hasta);
  }

  comentariosPorDia(desde: string, hasta: string) {
    return this.http.get<Dato[]>(environment.apiUrl + '/estadisticas/comentarios-por-dia?desde=' + desde + '&hasta=' + hasta);
  }

  comentariosPorPublicacion(desde: string, hasta: string) {
    return this.http.get<Promedio>(environment.apiUrl + '/estadisticas/comentarios-por-publicacion?desde=' + desde + '&hasta=' + hasta);
  }

  ingresosPorUsuario(desde: string, hasta: string) {
    return this.http.get<Dato[]>(environment.apiUrl + '/estadisticas/ingresos-por-usuario?desde=' + desde + '&hasta=' + hasta);
  }

  visitasPorUsuario(desde: string, hasta: string) {
    return this.http.get<Dato[]>(environment.apiUrl + '/estadisticas/visitas-por-usuario?desde=' + desde + '&hasta=' + hasta);
  }

  meGustaPorDia(desde: string, hasta: string) {
    return this.http.get<Dato[]>(environment.apiUrl + '/estadisticas/me-gusta-por-dia?desde=' + desde + '&hasta=' + hasta);
  }
}