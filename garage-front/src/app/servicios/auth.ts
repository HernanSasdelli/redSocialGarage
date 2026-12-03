import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';


@Injectable({providedIn:'root'})

export class Auth {

    //Propiedades

    private http= inject(HttpClient);

    //Metodos
    login(correo:string, clave: string){
        return this.http.post(environment.apiUrl + '/auth/login', {correo:correo, clave:clave});
    }

      //Registro
    /*registro(nombre: string, apellido: string, correo: string, usuario: string, clave: string, fechaNacimiento: string, descripcion: string) {
        return this.http.post(environment.apiUrl + '/auth/registro', {
        nombre:nombre,
        apellido:apellido,
        correo:correo,
        usuario:usuario,
        clave:clave,
        fechaNacimiento:fechaNacimiento,
        descripcion:descripcion
        });
    }*/
   /*
   //Registro armado con FormData para Cloudinary
   registro(nombre: string, apellido:string,correo:string , usuario:string,clave:string,fechaNacimiento:string,descripcion:string,
    foto:File|null){
        const datos=new FormData();
        datos.append('nombre', nombre);
        datos.append('apellido', apellido);
        datos.append('correo', correo);
        datos.append('usuario', usuario);
        datos.append('clave', clave);
        datos.append('fechaNacimiento', fechaNacimiento);
        datos.append('descripcion', descripcion);
        if(foto){
            datos.append('foto', foto);

        }
        return this.http.post(environment.apiUrl + '/auth/registro', datos)

    } */

        //autrodesrtuccion del resgustro, ahora pasa todo al componente.. y lo reutulizo

    registro(datos: FormData){
        return this.http.post(environment.apiUrl + '/auth/registro', datos);
    }

    /*//capturo el usuario y parceo a texto
    guardarUsuario(usuario: any) {
        localStorage.setItem('usuario', JSON.stringify(usuario));
    }*/


    //aca lo devuelvo cuando la pagina necesita saber quien es, lo parseo
    usuarioActual() {
        const texto = localStorage.getItem('usuario');
        if (texto) {
        return JSON.parse(texto);
        }
        return null;
    }

    esAdmin() {
        const usuario = this.usuarioActual();
        return usuario?.tipo === 'admin';
    }
    actualizarUsuarioGuardado(usuario: any) {
        localStorage.setItem('usuario', JSON.stringify(usuario));
    }
       
    guardarSesion(respuesta: any) {
        localStorage.setItem('usuario',
        JSON.stringify(respuesta.usuario));
        localStorage.setItem('token', respuesta.token);
    }

    //el token para mandarlo en cada pedido
    tokenActual() {
        return localStorage.getItem('token');
    }
    cerrarSesion() {
        localStorage.removeItem('usuario');
        localStorage.removeItem('token');
    }

    vencimientoToken() {
        const token = this.tokenActual();
        if (!token) {
            return 0;
        }
        const partes = token.split('.');
        const payload = JSON.parse(atob(partes[1]));
        return payload.exp * 1000;
    }

    refrescar() {
        return this.http.post(environment.apiUrl + '/auth/refrescar', {});
    }

    guardarToken(token: string) {
        localStorage.setItem('token', token);
    }

    autorizar() {
        return this.http.post(environment.apiUrl + '/auth/autorizar', {});
    }
    


}