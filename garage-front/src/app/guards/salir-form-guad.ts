import { CanDeactivateFn } from '@angular/router';

export interface FormularioConSalida {
  puedeSalir(destino: string): boolean;
}

export const salirFormGuard: CanDeactivateFn<FormularioConSalida> = (component, currentRoute, currentState, nextState) => {
  return component.puedeSalir(nextState.url);
};