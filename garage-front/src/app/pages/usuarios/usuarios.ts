import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { UsuariosService } from '../../servicios/usuarios';
import { Auth } from '../../servicios/auth';
import { Usuario } from '../../modelos/usuario';
import { contrasenaSegura } from '../../validadores/usuario.validators';
import { FotoPerfilPipe } from '../../pipes/foto-perfil-pipe';
import { Alerta } from '../../directivas/alerta';

@Component({
  imports: [ReactiveFormsModule, FotoPerfilPipe, Alerta ],
  selector: 'app-usuarios',
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {

  private usuariosService = inject(UsuariosService);
  private auth = inject(Auth);

  usuarios = signal<Usuario[]>([]);
  mensajeError = signal('');
  mensajeOk = signal('');
  foto: File | null = null;

  formUsuario = new FormGroup({
    nombre: new FormControl('', {validators: [Validators.required, Validators.maxLength(30), Validators.minLength(2)]}),
    apellido: new FormControl('', {validators: [Validators.required, Validators.maxLength(30), Validators.minLength(2)]}),
    correo: new FormControl('', {validators: [Validators.required, Validators.email]}),
    usuario: new FormControl('', {validators: [Validators.required, Validators.maxLength(20), Validators.minLength(2)]}),
    clave: new FormControl('', {validators: [Validators.required, contrasenaSegura()]}),
    fechaNacimiento: new FormControl('', {validators: [Validators.required]}),
    descripcion: new FormControl('', {validators: [Validators.maxLength(140)]}),
    tipo: new FormControl('usuario'),
  });

  ngOnInit() {
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.usuariosService.traerUsuarios().subscribe(lista => this.usuarios.set(lista));
  }

  esYo(id: string) {
    return this.auth.usuarioActual()?._id === id;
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
    this.foto = archivo;
  }

  armarDatos() {
    const valores = this.formUsuario.value;
    const datos = new FormData();
    datos.append('nombre', valores.nombre!);
    datos.append('apellido', valores.apellido!);
    datos.append('correo', valores.correo!);
    datos.append('usuario', valores.usuario!);
    datos.append('clave', valores.clave!);
    datos.append('fechaNacimiento', valores.fechaNacimiento!);
    datos.append('descripcion', valores.descripcion!);
    datos.append('tipo', valores.tipo!);
    if (this.foto) {
      datos.append('foto', this.foto);
    }
    return datos;
  }

  btnCrearUsuario() {
    this.mensajeError.set('');
    this.mensajeOk.set('');
    if (this.formUsuario.invalid) {
      this.formUsuario.markAllAsTouched();
      return;
    }
    this.usuariosService.crearUsuario(this.armarDatos()).subscribe({
      next: () => this.usuarioCreado(),
      error: (error) => this.mostrarError(error)
    });
  }

  usuarioCreado() {
    this.mensajeOk.set('Usuario creado');
    this.formUsuario.reset({tipo:'usuario'});
    this.foto = null;
    this.cargarUsuarios();
  }

  btnDeshabilitarUsuario(id: string) {
    this.usuariosService.deshabilitarUsuario(id).subscribe(() => this.cargarUsuarios());
  }

  btnHabilitarUsuario(id: string) {
    this.usuariosService.habilitarUsuario(id).subscribe(() => this.cargarUsuarios());
  }

  limpiarMensajes() {
    this.mensajeError.set('');
    this.mensajeOk.set('');
  }

  mostrarError(error: HttpErrorResponse) {
    if (error.status === 409) {
      this.mensajeError.set(error.error.message);
    } else if (error.status === 400) {
      this.mensajeError.set(error.error.message.join(', '));
    } else {
      this.mensajeError.set('No se pudo crear el usuario');
    }
  }
}