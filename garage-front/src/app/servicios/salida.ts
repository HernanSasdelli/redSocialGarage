import { Injectable, signal } from '@angular/core';

@Injectable({providedIn:'root'})

export class SalidaService {

  mostrar = signal(false);
  responder: any;

  preguntar() {
    this.mostrar.set(true);
    return new Promise<boolean>((resolve) => {
      this.responder = resolve;
    });
  }

  btnSalir() {
    this.mostrar.set(false);
    this.responder(true);
  }

  btnQuedarme() {
    this.mostrar.set(false);
    this.responder(false);
  }
}