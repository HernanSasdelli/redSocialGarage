import { Component,signal, input, output} from '@angular/core';
import { ReactiveFormsModule, ValidatorFn,ValidationErrors, AbstractControl } from '@angular/forms';
import { FormControl, FormGroup, Validators} from '@angular/forms';

import { contrasenaSegura, contrasenaCoinciden } from '../../validadores/usuario.validators';
import { Alerta } from '../../directivas/alerta';

import { RestantesPipe } from '../../pipes/restantes-pipe';
//FUnciones


@Component({
  imports: [ReactiveFormsModule, Alerta, RestantesPipe],
  selector: 'app-form-usuario',
  styleUrl: './form-usuario.css',
  templateUrl: './form-usuario.html',
})
export class FormUsuario {

  //propiedades
  dias: number [] = [];
  meses: string[] = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
  anios: number[] = [];

  vistaPrevia = 'Piloto.png';

  foto: File | null=null;

  clave = new FormControl('', { validators: [Validators.required, contrasenaSegura()] });

  mensajeError = signal('');
  mostrarClave = signal(false);

  mostrarTipo = input<boolean>(false);
  textoBoton = input<string>('Crear cuenta');
  cambioDatos = output<FormData>();

  //Formulario de registro
  formRegistro = new FormGroup({
    nombre: new FormControl('',{ validators: [Validators.required, Validators.maxLength(30), Validators.minLength(2)]}),
    apellido: new FormControl('', {validators: [Validators.required, Validators.maxLength(30), Validators.minLength(2)]}),
    correo: new FormControl('',{ validators: [Validators.required, Validators.email]}),
    usuario: new FormControl('', {validators: [Validators.required, Validators.maxLength(20), Validators.minLength(2)]}),
    clave: this.clave,
    repetir: new FormControl('', {validators: [ Validators.required, contrasenaCoinciden(this.clave)]}),
    
    dia: new FormControl('',{ validators: [Validators.required]}),
    mes: new FormControl('',{ validators: [Validators.required]}),
    anio: new FormControl('',{ validators: [Validators.required]}),

    descripcion: new FormControl('', {validators: [Validators.required, Validators.maxLength(140)]}),
    tipo: new FormControl('usuario')
  });



    //CONSTRUCTOR
    constructor(){
      const anioActual = new Date().getFullYear();
      

      for(let d=1; d <= 31; d++ ){
        this.dias.push(d);
      }
      
    
      for (let a=anioActual; a >= (anioActual-100);a-- ){
        this.anios.push(a);

      }   

    }


    //Metodos
    registrarme (){
      this.mensajeError.set('');

      if(this.formRegistro.invalid){
        
        this.formRegistro.markAllAsTouched();
        this.mensajeError.set('Hay datos incompletos o mal cargados');
        return;
      }

      let fechaNacimiento = this.armarFecha(this.formRegistro.value.dia!, this.formRegistro.value.mes!, this.formRegistro.value.anio!);

        const datos=new FormData();
        datos.append('nombre', this.formRegistro.value.nombre!);
        datos.append('apellido', this.formRegistro.value.apellido!);
        datos.append('correo', this.formRegistro.value.correo!);
        datos.append('usuario', this.formRegistro.value.usuario!);
        datos.append('clave', this.formRegistro.value.clave!);
        datos.append('fechaNacimiento', fechaNacimiento);
        datos.append('descripcion', this.formRegistro.value.descripcion!);
        if(this.mostrarTipo()){
            datos.append('tipo', this.formRegistro.value.tipo!);
        }
        if(this.foto){
            datos.append('foto', this.foto);

        }
      this.cambioDatos.emit(datos);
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
        this.mensajeError.set('');
        this.foto = archivo;
        this.vistaPrevia = URL.createObjectURL(archivo);
      }

    

    //El back ESPERA: 1990-03-05
    armarFecha(dia: string, mes: string, anio: string) {
      if (dia.length === 1) {
        dia = '0' + dia;
      }
      if (mes.length === 1) {
        mes = '0' + mes;
      }
      return anio + '-' + mes + '-' + dia;
    }


    
    btnMostrarClave() {
      this.mostrarClave.set(!this.mostrarClave());
    }

  }