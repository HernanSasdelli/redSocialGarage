import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Chart } from 'chart.js/auto';
import { EstadisticasService, Dato, Promedio } from '../../servicios/estadisticas';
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
  pestana = signal('publicaciones');
  promedioTotal = signal(0);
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

  btnPestana(nombre: string) {
    this.pestana.set(nombre);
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
    //nuevo
    this.estadisticasService.ingresosPorUsuario(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarIngresos(datos));
    this.estadisticasService.visitasPorUsuario(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarVisitas(datos));
    this.estadisticasService.meGustaPorDia(valores.desde!, valores.hasta!).subscribe(datos => this.dibujarMeGusta(datos));
  }


  borrarGraficos() {
    for (const grafico of this.graficos) {
      grafico.destroy();
    }
    this.graficos = [];
  }

  separarDatos(datos: Dato[]) {
    const etiquetas: string[] = [];
    const cantidades: number[] = [];
    for (const dato of datos) {
      etiquetas.push(dato.etiqueta);
      cantidades.push(dato.cantidad);
    }
    return {etiquetas:etiquetas, cantidades:cantidades};
  }

  //publicaciones x uxsuario (DONA)
  dibujarPublicaciones(datos: Dato[]) {
    const separados = this.separarDatos(datos);
    const grafico = new Chart('graficoPublicaciones', {
      type: 'doughnut',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Publicaciones', data: separados.cantidades, backgroundColor: ['#f47f20', '#5bb8e8', '#2b9bd6', '#ffb347', '#1f3a5f', '#9fd8f5', '#c85a00', '#7a7a7a'] }]
      }
    });
    this.graficos.push(grafico);
  }

  //comentarios por dia
  dibujarComentarios(datos: Dato[]) {
    const separados = this.separarDatos(datos);
    const grafico = new Chart('graficoComentarios', {
      type: 'bar',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Comentarios', data: separados.cantidades, backgroundColor: '#f47f20' }]
      },
      options: {
        indexAxis: 'y',
        scales: { x: { beginAtZero: true, suggestedMax: 5, ticks: { precision: 0 } } }
      }
    });
    this.graficos.push(grafico);
  }

  //promedio de comentarios x dia
  dibujarPorPublicacion(datos: Promedio) {
    this.promedioTotal.set(datos.promedioTotal);
    const separados = this.separarDatos(datos.dias);
    const grafico = new Chart('graficoPorPublicacion', {
      type: 'line',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Promedio', data: separados.cantidades, fill: true, tension: 0.3, borderColor: '#2b9bd6', backgroundColor: 'rgba(91, 184, 232, 0.8)', pointRadius: 0 }]
      },
      options: {
        scales: { y: { beginAtZero: true } }
      }
    });
    this.graficos.push(grafico);
  }



  //para las 3 nuevas
    //cuantos login x usuario /BARRAS
  dibujarIngresos(datos: Dato[]) {
    const separados = this.separarDatos(datos);
    const grafico = new Chart('graficoIngresos', {
      type: 'bar',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Ingresos', data: separados.cantidades, backgroundColor: '#5bb8e8', barThickness: 28 }]
      },
      options: {
        indexAxis: 'y',
        scales: { x: { beginAtZero: true, suggestedMax: 5, ticks: { precision: 0 } } }
      }
    });
    this.graficos.push(grafico);
  }

  //visitas NARANJA
  dibujarVisitas(datos: Dato[]) {
    const separados = this.separarDatos(datos);
    const grafico = new Chart('graficoVisitas', {
      type: 'bar',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Visitas', data: separados.cantidades, backgroundColor: '#f47f20' }]
      },
      options: {
        scales: { y: { beginAtZero: true, suggestedMax: 5, ticks: { precision: 0 } } }
      }
    });
    this.graficos.push(grafico);
  }

  //me gusta dados por dia
  dibujarMeGusta(datos: Dato[]) {
    const separados = this.separarDatos(datos);
    const grafico = new Chart('graficoMeGusta', {
      type: 'line',
      data: {
        labels: separados.etiquetas,
        datasets: [{ label: 'Me gusta', data: separados.cantidades, borderColor: '#2b9bd6', backgroundColor: '#2b9bd6', pointRadius: 5 }]
      },
      options: {
        scales: {
          x: { grid: { display: false } },
          y: { display: false, beginAtZero: true }
        }
      }
    });
    this.graficos.push(grafico);
  }
}