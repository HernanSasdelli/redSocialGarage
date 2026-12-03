import { Component,signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../servicios/auth';
import { PublicacionesService } from '../../servicios/publicaciones';
import { HttpErrorResponse } from '@angular/common/http';
import { RestantesPipe } from '../../pipes/restantes-pipe';
import { Modal } from '../../componentes/modal/modal';



@Component({
  imports: [ReactiveFormsModule, RestantesPipe, Modal],
  selector: 'app-crear-publicacion',
  styleUrl: './crear-publicacion.css',
  templateUrl: './crear-publicacion.html',
})
export class CrearPublicacion {

  //Propiedad
  formPublicacion = new FormGroup ({
    titulo : new FormControl('',{ validators: [Validators.required, Validators.maxLength(80)]}) ,
    descripcion : new FormControl('',{ validators: [Validators.required, Validators.maxLength(400)]})
  })

  imagen: File | null = null;
  vistaPrevia = '';
  mensajeError = signal('');
  enviando = signal(false); //para que no se duplique la publicacion si se hace click 
                            //varias veces en el boton publicar

  avisoSalir = signal(false);
  salidaConfirmada = false;
  destino = '';

  //Constructor
  constructor(private router: Router, private auth: Auth, private publicacionesService: PublicacionesService) {}


        //Metodos

  //Metodo para subir imagen
  elegirImagen(evento: any) {
    const archivo = evento.target.files[0];
    if (!archivo) {
      return;
    }
    //maximo 4 MB, vercel corta en 4.5 no en 5
    if (archivo.size > 4 * 1024 * 1024) {
      this.mensajeError.set('La imagen no puede pesar más de 4 MB');
      evento.target.value = '';
      return;
    }
    this.mensajeError.set('');
    this.imagen = archivo;
    this.vistaPrevia = URL.createObjectURL(archivo);
  }

  //Publicar
  publicar() {
    this.mensajeError.set('');
    //si ya se esta mandando, no mando otra vez
    if (this.enviando()) {
      return;
    }
    if (this.formPublicacion.invalid) {
      this.formPublicacion.markAllAsTouched();
      return;
    }
 
   
    this.enviando.set(true);

    this.publicacionesService.crear(
      this.formPublicacion.value.titulo!,
      this.formPublicacion.value.descripcion!,
  
      this.imagen
    ).subscribe({
      next: () => this.router.navigate(['/garage/publicaciones']),
      error: (error) => {
        this.enviando.set(false);
        this.mostrarError(error);
      }
    });
  }
    mostrarError(error: HttpErrorResponse) {
    if (error.status === 0) {
      this.mensajeError.set('No se pudo conectar con el servidor');
    } else if (error.status === 413) {
      this.mensajeError.set('La imagen no puede pesar más de 5 MB');
    } else if (error.status === 400) {
      this.mensajeError.set(error.error.message.join(', '));
    } else if (error.status === 500) {
      this.mensajeError.set(error.error.message);
    } else {
      this.mensajeError.set('No se pudo publicar, probá de nuevo');
    }
  }
  //cuantos caracteres le quedan a la descripcion-JAS
  //lo mande en un pipe para usar en todos lados.
  caracteresRestantes() {
    const texto = this.formPublicacion.controls.descripcion.value;
    if (texto === null) {
      return 400;
    }
    return 400 - texto.length;
  }

   hayCambios() {
    return this.formPublicacion.dirty && !this.enviando();
  }
    puedeSalir(destino: string) {
    if (this.salidaConfirmada || !this.formPublicacion.dirty) {
      return true;
    }
    this.destino = destino;
    this.avisoSalir.set(true);
    return false;
  }

  salirSinGuardar() {
    this.salidaConfirmada = true;
    this.avisoSalir.set(false);
    this.router.navigateByUrl(this.destino);
  }

  quedarme() {
    this.avisoSalir.set(false);
  }


}
