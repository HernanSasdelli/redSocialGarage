import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from '../publicaciones/entities/publicacion.entity';
import { Comentario } from '../comentarios/entities/comentario.entity';
import { RangoDto } from './dto/rango.dto';

@Injectable()
export class EstadisticasService {

  constructor(@InjectModel(Publicacion.name) private publicacionModel: Model<Publicacion>,
    @InjectModel(Comentario.name) private comentarioModel: Model<Comentario>) {}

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

  async publicacionesPorUsuario(rango: RangoDto) {
    const publicaciones = await this.publicacionModel.find({activo:true, fecha:this.armarRango(rango)})
      .populate('autor', 'usuario');
    const etiquetas: string[] = [];
    for (const publicacion of publicaciones) {
      const autor: any = publicacion.autor;
      if (autor) {
        etiquetas.push(autor.usuario);
      }
    }
    return this.contarPorEtiqueta(etiquetas);
  }

  async comentariosPorDia(rango: RangoDto) {
    const comentarios = await this.comentarioModel.find({activo:true, fecha:this.armarRango(rango)})
      .sort({fecha:1});
    const etiquetas: string[] = [];
    for (const comentario of comentarios) {
      etiquetas.push(comentario.fecha.toISOString().slice(0, 10));
    }
    return this.contarPorEtiqueta(etiquetas);
  }

  async comentariosPorPublicacion(rango: RangoDto) {
    const comentarios = await this.comentarioModel.find({activo:true, fecha:this.armarRango(rango)})
      .populate('publicacion', 'titulo');
    const etiquetas: string[] = [];
    for (const comentario of comentarios) {
      const publicacion: any = comentario.publicacion;
      if (publicacion) {
        etiquetas.push(publicacion.titulo);
      }
    }
    return this.contarPorEtiqueta(etiquetas);
  }
}