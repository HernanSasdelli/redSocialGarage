import { CanDeactivateFn } from '@angular/router';

export interface ConCambios {
  hayCambios(): boolean;
}

export const salidaGuard: CanDeactivateFn<ConCambios> = (componente) => {
  if (componente.hayCambios()) {
    return confirm('Tenés datos sin guardar. ¿Querés salir igual?');
  }
  return true;
};