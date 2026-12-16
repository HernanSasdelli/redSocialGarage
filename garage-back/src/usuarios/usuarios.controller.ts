import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../guards/auth/auth.guard';
import { AdminGuard } from '../guards/admin/admin.guard';
import { UseInterceptors, UploadedFile, HttpCode } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ArchivosService } from '../archivos/archivos.service';
import { Req } from '@nestjs/common';
import { Put } from '@nestjs/common';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { ConsultaUsuariosDto } from './dto/consulta-usuarios.dto';



@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService,
    private archivosService: ArchivosService) {}



  @UseGuards(AuthGuard, AdminGuard)
  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  //lista para compartir: cualquier logueado (sin AdminGuard)
  @UseGuards(AuthGuard)
  @Get('lista')
  traerListaParaCompartir(@Query() consulta: ConsultaUsuariosDto) {
    return this.usuariosService.traerListaParaCompartir(consulta);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Req() pedido: any) {
    await this.usuariosService.registrarVisita(id, pedido.user.sub);
    return this.usuariosService.findOne(id);
  }

  @UseGuards(AuthGuard, AdminGuard)
  @Post()
  @UseInterceptors(FileInterceptor('foto', {storage:memoryStorage(), limits:{fileSize:4 * 1024 * 1024}}))
  async crearUsuario(@Body() createUsuarioDto: CreateUsuarioDto, @UploadedFile() foto: Express.Multer.File) {
    if (foto) {
      createUsuarioDto.foto = await this.archivosService.subirImagen(foto);
    }
    return this.usuariosService.crearUsuarioDesdeAdmin(createUsuarioDto);
  }
/*
  deshabilitarUsuario(@Param('id') id: string) {
    return this.usuariosService.deshabilitarUsuario(id);
  }*/
  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':id')
  deshabilitarUsuario(@Param('id') id: string, @Req() pedido: any) {
    const idAdmin = pedido.user.sub;
    return this.usuariosService.deshabilitarUsuario(id, idAdmin);
  }

  @UseGuards(AuthGuard, AdminGuard)
  @HttpCode(200)
  @Post(':id/habilitar')
  habilitarUsuario(@Param('id') id: string) {
    return this.usuariosService.habilitarUsuario(id);
  }
  
  @UseGuards(AuthGuard)
  @Put('perfil')
  @UseInterceptors(FileInterceptor('foto', {storage:memoryStorage(), limits:{fileSize:4 * 1024 * 1024}}))
  async actualizarPerfil(@Body() actualizarPerfilDto: ActualizarPerfilDto, @UploadedFile() foto: Express.Multer.File, @Req() pedido: any) {
    const id = pedido.user.sub;
    if (foto) {
      actualizarPerfilDto.foto = await this.archivosService.subirImagen(foto);
    }
    return this.usuariosService.actualizarPerfil(id, actualizarPerfilDto);
  }

}