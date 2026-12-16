import { Component, inject, output, signal } from '@angular/core';
import { Autor } from '../../modelos/publicacion';
import { UsuariosService } from '../../servicios/usuarios';
import { ScrollContenedor } from '../../directivas/scroll-contenedor';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';

@Component({
  selector: 'app-modal-compartir',
  imports: [ScrollContenedor, FotoPerfilPipe],
  templateUrl: './modal-compartir.html',
  styleUrl: './modal-compartir.css',
})
export class ModalCompartir {

  //Propiedades
  private usuariosService = inject(UsuariosService);

  usuarios = signal<Autor[]>([]);
  total = signal(0);
  limit = 10;
  cargando = false;

  tildados = signal<string[]>([]);

  compartir = output<string[]>();
  cerrar = output<void>();

      //Metodos

  ngOnInit() {
    this.cargar();
  }

  //pido desde los que ya tengo en la lista
  cargar() {
    this.cargando = true;
    const desde = this.usuarios().length;
    this.usuariosService.traerListaParaCompartir(desde, this.limit).subscribe((resultado) => {
      const lista = this.usuarios();
      for (const usuario of resultado.usuarios) {
        lista.push(usuario);
      }
      this.usuarios.set([...lista]);

      this.total.set(resultado.total);
      this.cargando = false;
    });
  }

  cargarMas() {
    if (this.cargando || !this.hayMas()) {
      return;
    }
    this.cargar();
  }

  hayMas() {
    return this.usuarios().length < this.total();
  }

  //si estaba tildado lo saco, si no lo agrego
  tildar(id: string) {
    const nueva: string[] = [];
    let estaba = false;
    for (const tildado of this.tildados()) {
      if (tildado === id) {
        estaba = true;
      } else {
        nueva.push(tildado);
      }
    }
    if (!estaba) {
      nueva.push(id);
    }
    this.tildados.set(nueva);
  }

  estaTildado(id: string) {
    for (const tildado of this.tildados()) {
      if (tildado === id) {
        return true;
      }
    }
    return false;
  }

  tocarCompartir() {
    this.compartir.emit(this.tildados());
  }

  tocarCerrar() {
    this.cerrar.emit();
  }
}