import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-cartel-guardar',
  imports: [],
  templateUrl: './cartel-guardar.html',
  styleUrl: './cartel-guardar.css',
})
export class CartelGuardar {
  guardada = input<boolean>(false);
  cantidad = input(0);

  tocar = output<void>();

  tocarCartel() {
    this.tocar.emit();
  }
}