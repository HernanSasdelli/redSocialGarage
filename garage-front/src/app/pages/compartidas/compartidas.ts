import { Component, signal } from '@angular/core';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';
import { Compartida } from '../../modelos/publicacion';
import { PublicacionesService } from '../../servicios/publicaciones';
import { ScrollInfinito } from '../../directivas/scroll-infinito';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo-pipe';
import { RouterLink } from '@angular/router';

@Component({
  imports: [CardPublicacion, ScrollInfinito, FotoPerfilPipe, TiempoRelativoPipe, RouterLink],
  selector: 'app-compartidas',
  styleUrl: './compartidas.css',
  templateUrl: './compartidas.html',
})
export class Compartidas {

  //Propiedades
  compartidas = signal<Compartida[]>([]);
  limit = 10;
  total = signal(0);
  cargando = false;

  //Constructor
  constructor(private publicacionesService: PublicacionesService) {}

      //Metodos

  ngOnInit() {
    this.cargar();
  }

  //pido desde las que ya tengo en pantalla
  cargar() {
    this.cargando = true;
    const desde = this.compartidas().length;
    this.publicacionesService.traerPubliCompartidas(desde, this.limit).subscribe((resultado) => {
      const lista = this.compartidas();
      for (const renglon of resultado.compartidas) {
        lista.push(renglon);
      }
      this.compartidas.set([...lista]);

      this.total.set(resultado.total);
      this.cargando = false;
    });
  }

  empezarDeNuevo() {
    this.compartidas.set([]);
    this.cargar();
  }

  cargarMas() {
    if (this.cargando || !this.hayMas()) {
      return;
    }
    this.cargar();
  }

  hayMas() {
    return this.compartidas().length < this.total();
  }
}