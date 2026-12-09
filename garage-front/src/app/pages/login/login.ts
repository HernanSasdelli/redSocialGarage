import { Component, signal} from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { contrasenaSegura } from '../../validadores/usuario.validators';

import { Auth } from '../../servicios/auth';
import { Alerta } from '../../directivas/alerta';


@Component({
  imports: [RouterLink,ReactiveFormsModule, Alerta],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  //Constructor
  constructor(private router: Router, private auth: Auth) {}
  //Propiedades
  mensajeError = signal('');
  mostrarClave = signal(false);

  btnMostrarClave() {
    this.mostrarClave.set(!this.mostrarClave());
  }

  btnAccesoRapido(correo: string, clave: string) {
    this.formLogin.setValue({correo:correo, clave:clave});
  }

  //Formulario de logn
  formLogin = new FormGroup({
    correo: new FormControl('',{ validators: [Validators.required, Validators.email]}),
    clave: new FormControl('', {validators: [Validators.required, contrasenaSegura()]})
  });


  ///Metodos
  
  //Ingresar
  ingresar (){
    this.mensajeError.set('');

    if(this.formLogin.invalid)
    {
      this.formLogin.markAllAsTouched();
      if (this.formLogin.controls.clave.hasError('contrasenaSegura')) {
        this.mensajeError.set('Correo o contraseña incorrectos');
      }
      return;
    }
    //console.log(this.formLogin.value);
    this.auth.login(this.formLogin.value.correo!, this.formLogin.value.clave!).subscribe({
      next: (usuario)=> {
        this.auth.guardarSesion(usuario);
        this.router.navigate(['/garage/perfil']);
      },
      error: (error)=> {
        
        if (error.status === 401){
          this.mensajeError.set('Correo o contraseña incorrectos');
        }else if (error.status === 403){//auth/auth.service.ts aca esta el error 403
          this.mensajeError.set(error.error.message);
        }else{
          this.mensajeError.set('No se pudo conectar con el servidor');
        }
      }
    });
  }


}
