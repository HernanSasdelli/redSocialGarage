import { Component,inject, signal } from '@angular/core';
import { Publicacion } from '../../modelos/publicacion';
import { CardPublicacion } from '../../componentes/card-publicacion/card-publicacion';

import { Auth } from '../../servicios/auth';
import { DatePipe } from '@angular/common';
import { PublicacionesService } from '../../servicios/publicaciones';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { UsuariosService } from '../../servicios/usuarios';
import { RestantesPipe } from '../../pipes/restantes-pipe';
import { Alerta } from '../../directivas/alerta';
import { ScrollInfinito } from '../../directivas/scroll-infinito';

@Component({
  imports: [CardPublicacion, DatePipe, FotoPerfilPipe, ReactiveFormsModule, RestantesPipe, Alerta, ScrollInfinito],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil {

  //Propiedades
  private auth = inject(Auth);
  private publicacionesService = inject(PublicacionesService);
  private usuariosService = inject(UsuariosService);

  usuario = signal(this.auth.usuarioActual());
  
  //mis publicaciones
  publicaciones = signal<Publicacion[]>([]);
  total = signal(0);
  limit = 3;
  cargando = false;

  editando = signal(false);
  vistaPrevia = signal('');
  fotoNueva: File | null = null;
  mensajeError = signal('');

  formPerfil = new FormGroup({
    nombre: new FormControl('', {validators: [Validators.required]}),
    apellido: new FormControl('', {validators: [Validators.required]}),
    descripcion: new FormControl('', {validators: [Validators.maxLength(140)]}),
    numero: new FormControl(9, {validators: [Validators.required, Validators.min(0), Validators.max(99)]}),
  });


  //Metodos

  ngOnInit() {
     this.verMas();
  }

  verMas() {
    this.cargando = true;
    const desde = this.publicaciones().length;
    this.publicacionesService.traer('fecha', desde, this.limit, this.usuario()._id).subscribe((resultado) => {
      const lista = this.publicaciones();
      for (const pub of resultado.publicaciones) {
        lista.push(pub);
      }
      this.publicaciones.set([...lista]);
      this.total.set(resultado.total);
      this.cargando = false;
    });
  }

  alLlegarAlFinal() {
    if (this.cargando || !this.hayMas()) {
      return;
    }
    this.verMas();
  }
    
  //vacio la lista y traigo de nuevo las ultimas(es para el borrar este)
  recargar() {
    this.publicaciones.set([]);
    this.verMas();
  }

  //veo el largo, si el largo es +chico que el total, hay mas publicaciones
  hayMas() {
    return this.publicaciones().length < this.total();
  }

  btnEditarPerfil() {
    const datos = this.usuario();
    this.formPerfil.patchValue({ 
      nombre: datos.nombre,
      apellido: datos.apellido,
      descripcion: datos.descripcion,
      numero: datos.numero
    });
    this.vistaPrevia.set(datos.foto);
    this.fotoNueva = null;
    this.mensajeError.set('');
    this.editando.set(true);
  }

  btnCancelarEdicion() {
    this.editando.set(false);
  }

  elegirFoto(evento: any) {
    const archivo = evento.target.files[0];
    if (!archivo) {
      return;
    }
    if (archivo.size > 4 * 1024 * 1024) {
      this.mensajeError.set('La imagen no puede pesar más de 4 MB');
      evento.target.value = '';
      return;
    }
    this.fotoNueva = archivo;
    this.vistaPrevia.set(URL.createObjectURL(archivo));
  }

  armarDatosPerfil() {
    const valores = this.formPerfil.value;
    const datos = new FormData();
    datos.append('nombre', valores.nombre!);
    datos.append('apellido', valores.apellido!);
    datos.append('descripcion', valores.descripcion!);
    datos.append('numero', String(valores.numero));
    if (this.fotoNueva) {
      datos.append('foto', this.fotoNueva);
    }
    return datos;
  }

  btnGuardarPerfil() {
    if (this.formPerfil.invalid) {
      this.formPerfil.markAllAsTouched();
      this.mensajeError.set('Hay datos incompletos o mal cargados');
      return;
    }
    this.usuariosService.actualizarPerfil(this.armarDatosPerfil()).subscribe({
      next: (usuarioNuevo) => this.perfilActualizado(usuarioNuevo),
      error: () => this.mensajeError.set('No se pudo guardar el perfil')
    });
  }

  perfilActualizado(usuarioNuevo: any) {
    this.auth.actualizarUsuarioGuardado(usuarioNuevo);
    this.usuario.set(usuarioNuevo);
    this.editando.set(false);
  }


  
  hayCambios() {
    return this.editando() && this.formPerfil.dirty;
  }
}