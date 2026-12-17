import { Component, input, output} from '@angular/core';
import { Publicacion } from '../../modelos/publicacion';
import { DatePipe } from '@angular/common';

import { inject, OnInit, signal } from '@angular/core';
import { Auth } from '../../servicios/auth';
import { PublicacionesService } from '../../servicios/publicaciones';
import { RuedaMeGusta } from '../rueda-me-gusta/rueda-me-gusta';
import { Ocultar } from '../../directivas/ocultar';
import { Modal } from '../modal/modal';
import { Router, RouterLink } from '@angular/router';
import { ComentariosService } from '../../servicios/comentarios';
import { Comentarios } from '../../modelos/publicacion';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo-pipe';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';
import { Zoom } from '../../directivas/zoom';
import { CartelGuardar } from '../cartel-guardar/cartel-guardar';
import { ModalCompartir } from '../modal-compartir/modal-compartir';


@Component({
  imports: [ RuedaMeGusta, Ocultar, Modal, TiempoRelativoPipe, FotoPerfilPipe, Zoom, RouterLink, CartelGuardar, ModalCompartir],
  selector: 'app-card-publicacion',
  styleUrl: './card-publicacion.css',
  templateUrl: './card-publicacion.html',
})
export class CardPublicacion {

  //Propiedades
  publicacion = input.required<Publicacion>();

  private auth = inject(Auth);
  private publicacionesService = inject(PublicacionesService);
  private router = inject(Router);
  private comentariosService = inject(ComentariosService);

      //manejo me gusta
  yaDiMeGusta = signal(false);
  cantidadMeGusta = signal(0);

      //manejo de publicaciones borradas
  confirmando = signal(false);
  borrada = output<void>();

      //ultimos comentarios abajo de la card
  mostrarComentarios = input(true);//en la pagina grande viene en false
  comentarios = signal<Comentarios[]>([]);


      //manejo de guardadas
  guardada = signal(false);
  saliendo = signal(false);
  desaparecerAlQuitar = input(false);//en la pagina guardadas viene en true
  quitadaDeGuardados = output<void>();
  cantidadGuardados = signal(0);

  //manejo de compartir
  compartiendo = signal(false);
  cantidadCompartidos = signal(0);

  ngOnInit() {
    this.mostrarMeGusta(this.publicacion());
   // this.consultarGuardada();
     //ahora viene con la publiacaion
    this.guardada.set(this.publicacion().guardada ?? false);
    this.cantidadGuardados.set(this.publicacion().cantidadGuardados ?? 0);
    this.cantidadCompartidos.set(this.publicacion().cantidadCompartidos ?? 0);

    //traigo los 2 ultimos comentarios//y ahora no mando a buscar comentarios si no los tiene..
    if (this.mostrarComentarios()&& this.publicacion().cantidadComentarios > 0) {
      const id = this.publicacion()._id;
      this.comentariosService.traer(id, 0, 2).subscribe((resultado) => {
        this.comentarios.set(resultado.comentarios);
      });
    }
  }

  //se fija si yo estoy en la lista y guarda el numero
  mostrarMeGusta(publicacion: Publicacion) {
    const yo = this.auth.usuarioActual()._id;
    let estoy = false;
    for (const megusta of publicacion.meGusta) {
      if (megusta.usuario === yo) {
        estoy = true;
      }
    }
    this.yaDiMeGusta.set(estoy);
    this.cantidadMeGusta.set(publicacion.cantidadMeGusta);
  }

  
  tocarMeGusta() {
    //const yo = this.auth.usuarioActual()._id;
    const id = this.publicacion()._id;
    if (this.yaDiMeGusta()) {
      this.publicacionesService.sacarMeGusta(id).subscribe(publicacion => this.mostrarMeGusta(publicacion));
    } else {
      this.publicacionesService.darMeGusta(id).subscribe(publicacion => this.mostrarMeGusta(publicacion));
    }
  }


    //le pregunto al back si la tengo guardada// no le pregunto mas, viene con la publicacion
 /* consultarGuardada() {
    const id = this.publicacion()._id;
    this.publicacionesService.estaGuardada(id).subscribe((respuesta) => {
      this.guardada.set(respuesta.guardada);
    });
  }*/

  //si esta guardada la quito, si no la guardo; el numero lo tomo de lo que devuelve el back
  tocarGuardar() {
    const id = this.publicacion()._id;
    if (this.guardada()) {
      this.publicacionesService.quitarDeGuardados(id).subscribe((publicacion) => {
        this.guardada.set(false);
        this.cantidadGuardados.set(publicacion.cantidadGuardados);
        if (this.desaparecerAlQuitar()) {
          this.saliendo.set(true);
          //espero que termine la animacion y aviso para que me saquen de la lista
          setTimeout(() => {
            this.quitadaDeGuardados.emit();
          }, 500);
        }
      });
    } else {
      this.publicacionesService.guardarPublicacion(id).subscribe((publicacion) => {
        this.guardada.set(true);
        this.cantidadGuardados.set(publicacion.cantidadGuardados);
      });
    }
  }

  esMia() {
    const yo = this.auth.usuarioActual()._id;
    return this.publicacion().autor._id === yo;
  }
  puedeBorrar() {
    return this.esMia() || this.auth.esAdmin();
  }


    //abro y cierro el modal
  preguntarBorrar() {
    this.confirmando.set(true);
  }

  cancelarBorrar() {
    this.confirmando.set(false);
  }

  //si dijo que si, la borro y aviso
  confirmarBorrar() {
   // const yo = this.auth.usuarioActual()._id;
    const id = this.publicacion()._id;
    this.publicacionesService.borrar(id).subscribe(() => {
      this.confirmando.set(false);
      this.borrada.emit();
      
    });
  }


    abrirPubliGrande() {
    const id = this.publicacion()._id;
    this.router.navigate(['/garage/publicacion', id]);
  }





  ///COMPARTIR

    abrirCompartir() {
    this.compartiendo.set(true);
  }

  cerrarCompartir() {
    this.compartiendo.set(false);
  }

  //un pedido por cada tildado; cuando volvieron todos, cierro el modal
  compartirConVarios(ids: string[]) {
    const id = this.publicacion()._id;
    let faltan = ids.length;
    for (const enviadoA of ids) {
      this.publicacionesService.compartirPublicacion(id, enviadoA).subscribe((publicacion) => {
        this.cantidadCompartidos.set(publicacion.cantidadCompartidos);
        faltan = faltan - 1;
        if (faltan === 0) {
          this.compartiendo.set(false);
        }
      });
    }
  }

}