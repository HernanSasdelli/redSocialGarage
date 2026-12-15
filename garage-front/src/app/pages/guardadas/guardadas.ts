import { Component, signal } from '@angular/core';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';
import { Publicacion } from '../../modelos/publicacion';
import { PublicacionesService } from '../../servicios/publicaciones';
import { ScrollInfinito } from '../../directivas/scroll-infinito';

@Component({
  imports: [CardPublicacion, ScrollInfinito],
  selector: 'app-guardadas',
  styleUrl: './guardadas.css',
  templateUrl: './guardadas.html',
})
export class Guardadas {

  //Propiedades
  publicaciones = signal<Publicacion[]>([]);
  limit = 10;
  total = signal(0);
  cargando = false;

  //Constructor
  constructor(private publicacionesService: PublicacionesService) {}

      //Metodos

  ngOnInit() {
    this.cargar();
  }

  //pido desde las que ya tengo en pantalla (si saque alguna no me salteo ninguna)
  cargar() {
    this.cargando = true;
    const desde = this.publicaciones().length;
    this.publicacionesService.traerPubliGuardadas(desde, this.limit).subscribe((resultado) => {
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
    this.cargar();
  }

  cargarMas() {
    if (this.cargando || !this.hayMas()) {
      return;
    }
    this.cargar();
  }

  hayMas() {
    return this.publicaciones().length < this.total();
  }

  //la card ya hizo su animacion, la saco de la lista
  sacarDeLaLista(id: string) {
    const nueva: Publicacion[] = [];
    for (const pub of this.publicaciones()) {
      if (pub._id !== id) {
        nueva.push(pub);
      }
    }
    this.publicaciones.set(nueva);
    this.total.set(this.total() - 1);
  }
}