import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Publicacion } from './entities/publicacion.entity';
import { Model,Types } from 'mongoose';

import { ConsultasService } from '../consultas/consultas.service';
import { ConsultaPublicacionesDto } from './dto/consulta-publicaciones.dto';
import {ForbiddenException} from '@nestjs/common/exceptions/forbidden.exception';
import { Comentario } from '../comentarios/entities/comentario.entity';
import { Guardado } from './entities/guardado.entity';
import { Compartido } from './entities/compartido.entity';

@Injectable()
export class PublicacionesService {

  constructor(@InjectModel(Publicacion.name) private publicacionModel: Model<Publicacion>,
   private consultasService: ConsultasService,
   @InjectModel(Comentario.name) private comentarioModel: Model<Comentario>,
   @InjectModel(Guardado.name) private guardadoModel: Model<Guardado>,
   @InjectModel(Compartido.name) private compartidoModel: Model<Compartido>) {}


  async create(createPublicacionDto: CreatePublicacionDto) {
    return await this.publicacionModel.create(createPublicacionDto);
    ///'This action adds a new publicacione';
  }

  armarFiltro(autor?: string) {
    const filtro: { activo: boolean, autor?: string } = {activo:true};//soo activas 
      if (autor !== undefined) {//y si viene el autor va con autor
        filtro.autor = autor;
    }
    return filtro;
  }



  
  async buscar(consulta: ConsultaPublicacionesDto, usuario: string) {

    //me armo todos los parametros
    const filtro = this.armarFiltro(consulta.autor);
    const orden = this.consultasService.armarOrden(consulta.orden);
    const pagina = this.consultasService.armarPagina(consulta.offset, consulta.limit);

    //y los uso en las publicaciones segun lo que traje
    const publicaciones = await this.publicacionModel
      .find(filtro)
      .sort(orden)
      .skip(pagina.offset)
      .limit(pagina.limit)
      .populate('autor','nombre apellido usuario foto');

    const total = await this.publicacionModel.countDocuments(filtro);

    //a cada una le pego si la tengo guardada
    return {publicaciones: await this.marcarGuardadas(publicaciones, usuario), total:total};
  }

  /*async findAll() {
    return await this.publicacionModel
    //.findOne({activo: true}) trae una sola
    .find({activo: true})
    .sort({fecha: -1})
    .populate('autor','nombre apellido usuario foto');
  }*/

  //si me pasan el usuario (GET :id) le pego si la tiene guardada; si no, la devuelvo como siempre
  async findOne(id: string, usuario?: string) {
    const publicacion = await this.publicacionModel
      .findById(id)
      .populate('autor','nombre apellido usuario foto');

    if (!usuario || !publicacion) {
      return publicacion;
    }
    const marcadas = await this.marcarGuardadas([publicacion], usuario);
    return marcadas[0];
  }

  async buscarActiva(id: string) {
      if (!Types.ObjectId.isValid(id)) {
        throw new NotFoundException('La publicación no existe');
      }
      const publicacion = await this.publicacionModel.findById(id);
      if (!publicacion || !publicacion.activo) {
        throw new NotFoundException('La publicación no existe');//ver de hacer tipo el 404
      }
      return publicacion;
    }


    //REEMPLAZO SACAR Y DAR ME GUSYA Y YA NO USAN ESTOS
    //uso $PUSH e #INC
/*
  async guardarMeGusta(id: string, lista: { usuario: Types.ObjectId, fecha: Date }[]) {
    await this.publicacionModel.findByIdAndUpdate(id, {
      meGusta:lista,
      cantidadMeGusta:lista.length,
    });
    return await this.findOne(id);
  }
  //llega la lista y le saco el me gusta y la devuvelvo 
  quitarMeGusta(lista: { usuario: Types.ObjectId, fecha: Date }[], usuario: string) {
    const nueva: { usuario: Types.ObjectId, fecha: Date }[] = [];
    for (const megusta of lista) {
      if (megusta.usuario.toString() !== usuario) {
        nueva.push(megusta);
      }
    }
    return nueva;
  }*/






  //recibo la lista y me fijo si esta
  yaDioMeGusta(lista: { usuario: Types.ObjectId, fecha: Date }[], usuario: string) {
    for (const megusta of lista) {
      if (megusta.usuario.toString() === usuario) {
        return true;
      }
    }
    return false;
  }


  //sacar y poner me gusta a mongo

/*//LOS REEMPLACE CPOR LA MISMA FIRMA PERO ADENTRO USAN $PUSH Y $INC
  //poner
    async darMeGusta(id: string, usuario: string) {
    const publicacion = await this.buscarActiva(id);
    if (this.yaDioMeGusta(publicacion.meGusta, usuario)) {
      return await this.findOne(id);
    }
    publicacion.meGusta.push({usuario:new Types.ObjectId(usuario), fecha:new Date()});
    return await this.guardarMeGusta(id, publicacion.meGusta);
  }


  //sacar
  async sacarMeGusta(id: string, usuario: string) {
    const publicacion = await this.buscarActiva(id);
    const lista = this.quitarMeGusta(publicacion.meGusta, usuario);
    return await this.guardarMeGusta(id, lista);
  }
  */
  async darMeGusta(id: string, usuario: string) {
    const publicacion = await this.buscarActiva(id);
    if (this.yaDioMeGusta(publicacion.meGusta, usuario)) {
      return await this.findOne(id);
    }
    await this.publicacionModel.findByIdAndUpdate(id, {
      $push: { meGusta: { usuario: new Types.ObjectId(usuario), fecha: new Date() } },
      $inc: { cantidadMeGusta: 1 },
    });
    return await this.findOne(id);
  }

  async sacarMeGusta(id: string, usuario: string) {
    const publicacion = await this.buscarActiva(id);
    if (!this.yaDioMeGusta(publicacion.meGusta, usuario)) {
      return await this.findOne(id);
    }
    await this.publicacionModel.findByIdAndUpdate(id, {
      $pull: { meGusta: { usuario: new Types.ObjectId(usuario) } },
      $inc: { cantidadMeGusta: -1 },
    });
    return await this.findOne(id);
  }

    //GUARDADOS

  //busco si este usuario tiene guardada esta publicacion (o null)
  async buscarGuardado(idPublicacion: string, usuario: string) {
    return await this.guardadoModel.findOne({publicacion:idPublicacion, usuario:usuario, activo:true});
  }

  async guardarPublicacion(id: string, usuario: string) {
    await this.buscarActiva(id);
    const guardado = await this.buscarGuardado(id, usuario);
    if (guardado) {
      throw new ConflictException('Ya guardaste esta publicación');
    }
    await this.guardadoModel.create({publicacion:id, usuario:usuario});
    await this.publicacionModel.findByIdAndUpdate(id, {$inc: {cantidadGuardados: 1}});
    return await this.findOne(id);
  }

  async quitarDeGuardados(id: string, usuario: string) {
    await this.buscarActiva(id);
    const guardado = await this.buscarGuardado(id, usuario);
    if (!guardado) {
      throw new NotFoundException('No tenías guardada esta publicación');
    }
    await this.guardadoModel.findByIdAndUpdate(guardado._id, {activo:false});
    await this.publicacionModel.findByIdAndUpdate(id, {$inc: {cantidadGuardados: -1}});
    return await this.findOne(id);
  }


/*
  async estaGuardada(id: string, usuario: string) {
    const guardado = await this.buscarGuardado(id, usuario);
    return {guardada: guardado !== null};
  }*/

  //le pego a cada publicacion si este usuario la tiene guardada
  //toObject: la paso a objeto comun(js) para poder agregarle un campo que no esta en el schema(mongo)
  async marcarGuardadas(publicaciones: any[], usuario: string) {
    const marcadas: any[] = [];
    for (const publicacion of publicaciones) {
      const objeto = publicacion.toObject();
      const guardado = await this.buscarGuardado(publicacion._id.toString(), usuario);
      objeto.guardada = guardado !== null;
      marcadas.push(objeto);
    }
    return marcadas;
  }

    //COMPARTIDOS

  //el que comparte sale del token, a quien se la manda viene en el body
  async compartirPublicacion(id: string, enviadoPor: string, enviadoA: string) {
    await this.buscarActiva(id);
    await this.compartidoModel.create({publicacion:id, enviadoPor:enviadoPor, enviadoA:enviadoA});
    await this.publicacionModel.findByIdAndUpdate(id, {$inc: {cantidadCompartidos: 1}});
    return await this.findOne(id);
  }

  //las que me mandaron a mi, de a pagina, con quien me la mando
  async traerPubliCompartidas(usuario: string, consulta: ConsultaPublicacionesDto) {
    const filtro = {enviadoA:usuario};
    const pagina = this.consultasService.armarPagina(consulta.offset, consulta.limit);

    const compartidos = await this.compartidoModel
      .find(filtro)
      .sort({fecha:-1, _id:-1})
      .skip(pagina.offset)
      .limit(pagina.limit)
      .populate({ path: 'publicacion', populate: { path: 'autor', select: 'nombre apellido usuario foto' } })
      .populate('enviadoPor', 'nombre apellido usuario foto');

    const total = await this.compartidoModel.countDocuments(filtro);

    //armo cada renglon: la publicacion (marcada si yo la guarde), quien me la mando y cuando
    const compartidas: any[] = [];
    for (const compartido of compartidos) {
      const publicacion: any = compartido.publicacion;
      if (publicacion && publicacion.activo) {
        const marcadas = await this.marcarGuardadas([publicacion], usuario);
        compartidas.push({
          _id: compartido._id,
          publicacion: marcadas[0],
          enviadoPor: compartido.enviadoPor,
          fecha: compartido.fecha,
        });
      }
    }
    return {compartidas:compartidas, total:total};
  }














  //mis guardadas, de a pagina, con la publicacion y su autor
  async traerPubliGuardadas(usuario: string, consulta: ConsultaPublicacionesDto) {
    const filtro = {usuario:usuario, activo:true};
    const pagina = this.consultasService.armarPagina(consulta.offset, consulta.limit);

    const guardados = await this.guardadoModel
      .find(filtro)
      .sort({fecha:-1, _id:-1})
      .skip(pagina.offset)
      .limit(pagina.limit)
      .populate({ path: 'publicacion', populate: { path: 'autor', select: 'nombre apellido usuario foto' } });

    const total = await this.guardadoModel.countDocuments(filtro);

    //me quedo con las publicaciones (si alguna se dio de baja, no la muestro); todas estan guardadas
    const publicaciones: any[] = [];
    for (const guardado of guardados) {
      const publicacion: any = guardado.publicacion;
      if (publicacion && publicacion.activo) {
        const objeto = publicacion.toObject();
        objeto.guardada = true;
        publicaciones.push(objeto);
      }
    }
    return {publicaciones:publicaciones, total:total};
  }







  //dar de baja la publicacion.
  async borrar(id: string, usuario: string, tipo: string) {
    const publicacion = await this.buscarActiva(id);
    if (publicacion.autor.toString() !== usuario && tipo !== 'admin') { //o soy el usuario que lo publico o soy el dueño de la pelota
      throw new ForbiddenException('No podés borrar una publicación de otro usuario');
    }
    await this.publicacionModel.findByIdAndUpdate(id, {activo:false});
    await this.borrarComentarios(id);
    return {mensaje:'Publicación borrada'};
  }

  async borrarComentarios(idPublicacion: string) {
    await this.comentarioModel.updateMany({publicacion:idPublicacion}, {activo:false});
  }
}
