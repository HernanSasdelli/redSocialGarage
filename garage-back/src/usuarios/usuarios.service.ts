import { Injectable,UnauthorizedException,ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';


import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ForbiddenException } from '@nestjs/common';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { ConsultasService } from '../consultas/consultas.service';
import { ConsultaUsuariosDto } from './dto/consulta-usuarios.dto';


@Injectable()
export class UsuariosService {

  ///REGISTRO
                                                                                                     
  constructor(@InjectModel(Usuario.name) private usuarioModel: Model<Usuario>, private consultasService: ConsultasService) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    
    const claveHash = await bcrypt.hash(createUsuarioDto.clave, 10);
    createUsuarioDto.clave = claveHash;
    return await this.usuarioModel.create(createUsuarioDto);
  }

  async findAll() {//sin sacar la clave mostraba todo en el back de vercel//ahora tampoco muestra el registro
    return await this.usuarioModel.find().select('-clave -registroIngresos -registroVisitas');
  }

  async findOne(id: string) {
     return await this.usuarioModel.findById(id).select('-clave -registroIngresos -registroVisitas');
  }

    //lista para elegir a quien compartir: solo habilitados, con lo minimo para mostrar, de a pagina
  async traerListaParaCompartir(consulta: ConsultaUsuariosDto) {
    const filtro = {habilitado:true};
    const pagina = this.consultasService.armarPagina(consulta.offset, consulta.limit);

    const usuarios = await this.usuarioModel
      .find(filtro)
      .select('usuario nombre apellido foto')
      .sort({usuario:1})
      .skip(pagina.offset)
      .limit(pagina.limit);

    const total = await this.usuarioModel.countDocuments(filtro);

    return {usuarios:usuarios, total:total};
  }


  async buscarPorCorreo(correo: string) {
    return await this.usuarioModel.findOne({correo:correo});
  }

  async buscarPorUsuario(usuario: string) {
    return await this.usuarioModel.findOne({usuario:usuario});
}


  async revisarUsuariosRepetidos(correo: string, usuario: string) {
    const correoExiste = await this.buscarPorCorreo(correo);
    if (correoExiste) {
      throw new ConflictException('El correo ya está en uso');
    }
    const usuarioExiste = await this.buscarPorUsuario(usuario);
    if (usuarioExiste) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }
  }

  async crearUsuarioDesdeAdmin(createUsuarioDto: CreateUsuarioDto) {
    await this.revisarUsuariosRepetidos(createUsuarioDto.correo, createUsuarioDto.usuario);
    const usuarioNuevo = await this.create(createUsuarioDto);
    return await this.findOne(usuarioNuevo._id.toString());
  }

  async buscarUsuarioPorId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('El usuario no existe');
    }
    const usuario = await this.usuarioModel.findById(id);
    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }
    return usuario;
  }

  async deshabilitarUsuario(id: string, idAdmin: string) {
    if (id === idAdmin) {
      throw new ForbiddenException('No podés deshabilitarte a vos mismo');
    }
    await this.buscarUsuarioPorId(id);
    await this.usuarioModel.findByIdAndUpdate(id, {habilitado:false});
    return {mensaje:'Usuario deshabilitado'};
  }

  async habilitarUsuario(id: string) {
    await this.buscarUsuarioPorId(id);
    await this.usuarioModel.findByIdAndUpdate(id, {habilitado:true});
    return {mensaje:'Usuario habilitado'};
  }

  async registrarIngreso(id: string) {
    const usuario = await this.buscarUsuarioPorId(id);
    const lista = usuario.registroIngresos;
    lista.push(new Date());
    await this.usuarioModel.findByIdAndUpdate(id, {registroIngresos:lista});
  }

  async registrarVisita(id: string, idVisitante: string) {
    if (id === idVisitante) {
      return;
    }
    const usuario = await this.buscarUsuarioPorId(id);
    const lista = usuario.registroVisitas;
    lista.push(new Date());
    await this.usuarioModel.findByIdAndUpdate(id, {registroVisitas:lista});
  }

  async actualizarPerfil(id: string, actualizarPerfilDto: ActualizarPerfilDto) {
    await this.buscarUsuarioPorId(id);
    await this.usuarioModel.findByIdAndUpdate(id, actualizarPerfilDto);
    return await this.findOne(id);
  }



}
