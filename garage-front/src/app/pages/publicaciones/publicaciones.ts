import { Component,signal } from '@angular/core';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';
import { Publicacion } from '../../modelos/publicacion';
import { PublicacionesService } from '../../servicios/publicaciones';
import { ScrollInfinito } from '../../directivas/scroll-infinito';

@Component({
  imports: [CardPublicacion, ScrollInfinito],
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

  empezarDeNuevo() {
    this.publicaciones.set([]);
    this.offset.set(0);
    this.cargar();
  }

  //si borre la ultima de la pagina vuelvo una para atras
  recargarDespuesDeBorrar() {
    /*if (this.publicaciones().length === 1 && this.offset() > 0) {
      this.offset.set(this.offset() - this.limit);
    }
    this.cargar();*/
    this.empezarDeNuevo();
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

  /*
  siguiente() {
    this.offset.set(this.offset() + this.limit);
    this.cargar();
  }
  anterior() {
    this.offset.set(this.offset() - this.limit);
    this.cargar();
  }

  hayAnterior() {
    return this.offset() > 0;
  }

  haySiguiente() {
    return this.offset() + this.limit < this.total();
  }

  paginaActual() {
    return this.offset() / this.limit + 1;
  }

  totalPaginas() {
    return Math.ceil(this.total() / this.limit);
  }
  */
}