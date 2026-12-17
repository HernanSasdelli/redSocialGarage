import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-ordenar',
  imports: [],
  templateUrl: './ordenar.html',
  styleUrl: './ordenar.css',
})
export class Ordenar {

  //Propiedades
  orden = input.required<string>();  
  cambio = output<string>();         

  
  opciones = [
    { valor: 'fecha', texto: 'Más recientes' },
    { valor: 'meGusta', texto: 'Más me gusta' },
    { valor: 'guardados', texto: 'Más guardadas' },
    { valor: 'compartidos', texto: 'Más compartidas' },
  ];

  //Metodos
  elegir(valor: string) {
    this.cambio.emit(valor);
  }
}