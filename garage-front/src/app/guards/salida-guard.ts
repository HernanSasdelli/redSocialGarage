import { CanDeactivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { SalidaService } from '../servicios/salida';

export interface ConCambios {
  hayCambios(): boolean;
}

export const salidaGuard: CanDeactivateFn<ConCambios> = (componente) => {
  const salida = inject(SalidaService);

  if (componente.hayCambios()) {
    return salida.preguntar();
  }
  return true;
};