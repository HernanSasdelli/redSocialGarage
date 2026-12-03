import { Component,signal} from '@angular/core';
import { RouterLink, Router } from '@angular/router';

import { Auth } from '../../servicios/auth';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../../componentes/modal/modal';
import { Alerta } from '../../directivas/alerta';
import { FormUsuario } from '../../componentes/form-usuario/form-usuario';
//FUnciones


@Component({
  imports: [RouterLink, Modal, Alerta, FormUsuario],
  selector: 'app-registro',
  styleUrl: './registro.css',
  templateUrl: './registro.html',
})
export class Registro {

  //propiedades
  mensajeError = signal('');
  registrado = signal(false);
  escribio = signal(false);

    //CONSTRUCTOR
    constructor(private router: Router, private auth: Auth){
    }


    //Metodos
    recibirDatos(datos: FormData) {
      this.mensajeError.set('');
      this.auth.registro(datos).subscribe({
        next: () =>
          this.registrado.set(true),
          error: (error) => this.mostrarError(error)
      }
    );
    }

    mostrarError(error: HttpErrorResponse) {
      if (error.status === 0) {
        this.mensajeError.set('No se pudo conectar con el servidor');
      } else if (error.status === 409) {
        this.mensajeError.set(error.error.message);//muestra el mensaje como viene del back

      } else if (error.status === 400) {
        this.mensajeError.set(error.error.message.join(', '));
      } else {
        this.mensajeError.set('No se pudo crear la cuenta, probá de nuevo');
      }
    }
    irAlLogin() {
      this.router.navigate(['/login']);
      
    }


    alEscribir() {
      this.mensajeError.set('');
      this.escribio.set(true);
    }

    hayCambios() {
      return this.escribio() && !this.registrado();
    }

  }