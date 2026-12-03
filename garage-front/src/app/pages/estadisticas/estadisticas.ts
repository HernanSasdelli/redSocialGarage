import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Chart } from 'chart.js/auto';
import { EstadisticasService, Dato } from '../../servicios/estadisticas';
import { Alerta } from '../../directivas/alerta';

@Component({
  imports: [ReactiveFormsModule, Alerta],
  selector: 'app-estadisticas',
  styleUrl: './estadisticas.css',
  templateUrl: './estadisticas.html',
})
export class Estadisticas implements OnInit {

  private estadisticasService = inject(EstadisticasService);

  mensajeError = signal('');
  graficos: Chart[] = [];

  formRango = new FormGroup({
    desde: new FormControl(this.haceUnMes(), {validators: [Validators.required]}),
    hasta: new FormControl(this.hoy(), {validators: [Validators.required]}),
  });

  ngOnInit() {
    this.btnVer();
  }

  hoy() {
    return new Date().toISOString().slice(0, 10);
  }

  haceUnMes() {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() - 1);
    return fecha.toISOString().slice(0, 10);
  }

  btnVer() {
    const valores = this.formRango.value;
    if (this.formRango.invalid || valores.desde! > valores.hasta!) {
      this.mensajeError.set('Elegí un rango válido: desde tiene que ser antes que hasta');
      return;
    }
    this.mensajeError.set('');
    this.borrarGraficos();
    this.estadisticasService.publicacionesPorUsuario(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarPublicaciones(datos));
    this.estadisticasService.comentariosPorDia(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarComentarios(datos));
    this.estadisticasService.comentariosPorPublicacion(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarPorPublicacion(datos));
  }

  borrarGraficos() {
    for (const grafico of this.graficos) {
      grafico.destroy();
    }
    this.graficos = [];
  }

  dibujarPublicaciones(datos: Dato[]) {
    this.armarGrafico('graficoPublicaciones', 'bar', datos, 'Publicaciones');
  }

  dibujarComentarios(datos: Dato[]) {
    this.armarGrafico('graficoComentarios', 'line', datos, 'Comentarios');
  }

  dibujarPorPublicacion(datos: Dato[]) {
    this.armarGrafico('graficoPorPublicacion', 'pie', datos, 'Comentarios');
  }

  armarGrafico(idCanvas: string, tipo: 'bar' | 'line' | 'pie', datos: Dato[], titulo: string) {
    const etiquetas: string[] = [];
    const cantidades: number[] = [];
    for (const dato of datos) {
      etiquetas.push(dato.etiqueta);
      cantidades.push(dato.cantidad);
    }
    const grafico = new Chart(idCanvas, {
      type: tipo,
      data: {
        labels: etiquetas,
        datasets: [{ label: titulo, data: cantidades, backgroundColor: ['#f47f20', '#5bb8e8', '#1b2a4a', '#ffb36b', '#9fd6f2', '#4a5d80'], borderColor: '#f47f20' }]
      },
      options: this.armarOpciones(tipo)
    });
  }

    armarOpciones(tipo: 'bar' | 'line' | 'pie') {
    if (tipo === 'pie') {
      return {};
    }
    return {
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0 } }
      }
    };
  }
}