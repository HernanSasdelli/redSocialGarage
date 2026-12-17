import { Component,signal } from '@angular/core';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';
import { Publicacion } from '../../modelos/publicacion';
import { PublicacionesService } from '../../servicios/publicaciones';
import { ScrollInfinito } from '../../directivas/scroll-infinito';

import { Ordenar } from '../../componentes/ordenar/ordenar';

@Component({
  imports: [CardPublicacion, ScrollInfinito, Ordenar],
  selector: 'app-publicaciones',
  styleUrl: './publicaciones.css',
  templateUrl: './publicaciones.html',
})
export class Publicaciones {

  //Propiedades
  publicaciones = signal<Publicacion[]>([]);
  orden = signal('fecha');
  offset = signal(0);
  limit = 10;
  
  total = signal(0);
  cargando = false;

  //Constructor
  constructor(private publicacionesService: PublicacionesService) {}

      //Metodos


  ngOnInit() {
       this.cargar();
    
  }

  cargar() {
    this.cargando = true;
    this.publicacionesService.traer(this.orden(), this.offset(), this.limit).subscribe((resultado) => {
      //this.publicaciones.set(resultado.publicaciones);
      const lista = this.publicaciones();
      for (const pub of resultado.publicaciones) {
        lista.push(pub);
      }
      this.publicaciones.set([...lista]);

      this.total.set(resultado.total);
      this.cargando = false;
    });  
  }


  //si borre la ultima de la pagina vuelvo una para atras
  recargarDespuesDeBorrar() {

    this.empezarDeNuevo();
  }

  empezarDeNuevo() {
    this.publicaciones.set([]);
    this.offset.set(0);
    this.cargar();
  }



  ordenarPor(orden: string) {
    this.orden.set(orden);
    /*this.offset.set(0);
    this.cargar();*/
    this.empezarDeNuevo();
  }

  cargarMas() {
    if (this.cargando || !this.hayMas()) {
      return;
    }
    this.offset.set(this.offset() + this.limit);
    this.cargar();
  }

  hayMas() {
    return this.publicaciones().length < this.total();
  }


}