import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';
import { Comentario } from '../comentarios/entities/comentario.entity';
import { RangoDto } from './dto/rango.dto';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Injectable()
export class EstadisticasService {

  constructor(@InjectModel(Publicacion.name) private publicacionModel: Model<Publicacion>,
    @InjectModel(Comentario.name) private comentarioModel: Model<Comentario>,
    @InjectModel(Usuario.name) private usuarioModel: Model<Usuario>) {}

  armarRango(rango: RangoDto) {
    const inicio = new Date(rango.desde);
    const fin = new Date(rango.hasta);
    fin.setHours(23, 59, 59, 999);
    return {$gte:inicio, $lte:fin};
  }

  contarPorEtiqueta(etiquetas: string[]) {
    const resultado: {etiqueta: string, cantidad: number}[] = [];
    for (const etiqueta of etiquetas) {
      const existente = resultado.find(item => item.etiqueta === etiqueta);
      if (existente) {
        existente.cantidad++;
      } else {
        resultado.push({etiqueta:etiqueta, cantidad:1});
      }
    }
    return resultado;
  }

  async armarUsuarios() {
    const usuarios = await this.usuarioModel.find().select('usuario');
    const lista: {etiqueta: string, cantidad: number}[] = [];
    for (const usuario of usuarios) {
      lista.push({etiqueta:usuario.usuario, cantidad:0});
    }
    return lista;
  }

  async publicacionesPorUsuario(rango: RangoDto) {
    const publicaciones = await this.publicacionModel.find({activo:true, fecha:this.armarRango(rango)})
      .populate('autor', 'usuario');
    const lista = await this.armarUsuarios();
    for (const publicacion of publicaciones) {
      const autor: any = publicacion.autor;
      const item = lista.find(elemento => autor && elemento.etiqueta === autor.usuario);
      if (item) {
        item.cantidad++;
      }
    }
    return lista;
  }

  armarDias(rango: RangoDto) {
    const dias: {etiqueta: string, cantidad: number}[] = [];
    const dia = new Date(rango.desde);
    const fin = new Date(rango.hasta);
    while (dia <= fin) {
      dias.push({etiqueta:dia.toISOString().slice(0, 10), cantidad:0});
      dia.setDate(dia.getDate() + 1);
    }
    return dias;
  }

  async comentariosPorDia(rango: RangoDto) {
    const comentarios = await this.comentarioModel.find({activo:true, fecha:this.armarRango(rango)});
    const dias = this.armarDias(rango);
    for (const comentario of comentarios) {
      const etiqueta = comentario.fecha.toISOString().slice(0, 10);
      const dia = dias.find(item => item.etiqueta === etiqueta);
      if (dia) {
        dia.cantidad++;
      }
    }
    return dias;
  }

  calcularPromedio(comentarios: Comentario[]) {
    const publicaciones: string[] = [];
    for (const comentario of comentarios) {
      const id = comentario.publicacion.toString();
      if (!publicaciones.includes(id)) {
        publicaciones.push(id);
      }
    }
    if (publicaciones.length === 0) {
      return 0;
    }
    return Math.round(comentarios.length / publicaciones.length * 10) / 10;
  }

  promedioDelDia(comentarios: Comentario[], etiqueta: string) {
    const delDia = comentarios.filter(comentario => comentario.fecha.toISOString().slice(0, 10) === etiqueta);
    return this.calcularPromedio(delDia);
  }

  async comentariosPorPublicacion(rango: RangoDto) {
    const comentarios = await this.comentarioModel.find({activo:true, fecha:this.armarRango(rango)});
    const dias = this.armarDias(rango);
    for (const dia of dias) {
      dia.cantidad = this.promedioDelDia(comentarios, dia.etiqueta);
    }
    return {dias:dias, promedioTotal:this.calcularPromedio(comentarios)};
  }

  contarEnRango(fechas: Date[], rango: RangoDto) {
    const limites = this.armarRango(rango);
    return fechas.filter(fecha => fecha >= limites.$gte && fecha <= limites.$lte).length;
  }

  async ingresosPorUsuario(rango: RangoDto) {
    const usuarios = await this.usuarioModel.find().select('usuario registroIngresos');
    const lista: {etiqueta: string, cantidad: number}[] = [];
    for (const usuario of usuarios) {
      lista.push({etiqueta:usuario.usuario, cantidad:this.contarEnRango(usuario.registroIngresos, rango)});
    }
    return lista;
  }

  async visitasPorUsuario(rango: RangoDto) {
    const usuarios = await this.usuarioModel.find().select('usuario registroVisitas');
    const lista: {etiqueta: string, cantidad: number}[] = [];
    for (const usuario of usuarios) {
      lista.push({etiqueta:usuario.usuario, cantidad:this.contarEnRango(usuario.registroVisitas, rango)});
    }
    return lista;
  }

  async meGustaPorDia(rango: RangoDto) {
    const publicaciones = await this.publicacionModel.find({activo:true}).select('meGusta');
    const dias = this.armarDias(rango);
    for (const publicacion of publicaciones) {
      for (const meGusta of publicacion.meGusta) {
        if (meGusta.fecha) {
          const etiqueta = meGusta.fecha.toISOString().slice(0, 10);
          const dia = dias.find(item => item.etiqueta === etiqueta);
          if (dia) {
            dia.cantidad++;
          }
        }
      }
    }
    return dias;
  }

}