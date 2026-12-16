import { Controller, Get, Post, Body, Param, Delete,UseInterceptors,UploadedFile,UseGuards, Query,Req } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';
import { CreatePublicacionDto } from './dto/create-publicacion.dto';

import { ArchivosService } from '../archivos/archivos.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { ConsultaPublicacionesDto } from './dto/consulta-publicaciones.dto';
import { AuthGuard } from '../guards/auth/auth.guard';
import { CompartirPublicacionDto } from './dto/compartir-publicacion.dto';



@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService,
     private archivosService: ArchivosService) {}

    //crear publicacion
  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('imagen', {storage:memoryStorage(), limits:{fileSize:4 * 1024 * 1024}}))
 
  async create(@Body() createPublicacionDto: CreatePublicacionDto, @UploadedFile() imagen: Express.Multer.File,
    @Req() pedido: any) {
    createPublicacionDto.autor = pedido.user.sub;
    if (imagen) {
      createPublicacionDto.imagen = await this.archivosService.subirImagen(imagen);
    }
    return this.publicacionesService.create(createPublicacionDto);
  }

  


  //sumar me gusta
  @UseGuards(AuthGuard)
  @Post(':id/me-gusta')
  darMeGusta(@Param('id') id: string, @Req() pedido: any) {
    const usuario= pedido.user.sub; //ahora lo saco del token
    return this.publicacionesService.darMeGusta(id, usuario);
  }
//restar me gusta
@UseGuards(AuthGuard)
  @Delete(':id/me-gusta')
  sacarMeGusta(@Param('id') id: string, @Req() pedido: any) {
    const usuario= pedido.user.sub; //ahora lo saco del token
    return this.publicacionesService.sacarMeGusta(id, usuario);
  }

    
  @UseGuards(AuthGuard)
  @Get()
  findAll(@Query() consulta: ConsultaPublicacionesDto, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.buscar(consulta, usuario);
  }


  //GUARDADOS
  @UseGuards(AuthGuard)
  @Get('guardadas')
  traerPubliGuardadas(@Query() consulta: ConsultaPublicacionesDto, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.traerPubliGuardadas(usuario, consulta);
  }

  /*@UseGuards(AuthGuard)
  @Get(':id/guardada')
  estaGuardada(@Param('id') id: string, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.estaGuardada(id, usuario);
  }*/

  @UseGuards(AuthGuard)
  @Post(':id/guardar')
  guardarPublicacion(@Param('id') id: string, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.guardarPublicacion(id, usuario);
  }

  @UseGuards(AuthGuard)
  @Post(':id/quitar-guardado')
  quitarDeGuardados(@Param('id') id: string, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.quitarDeGuardados(id, usuario);
  }

    //COMPARTIDOS
  @UseGuards(AuthGuard)
  @Get('compartidas')
  traerPubliCompartidas(@Query() consulta: ConsultaPublicacionesDto, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.traerPubliCompartidas(usuario, consulta);
  }

  @UseGuards(AuthGuard)
  @Post(':id/compartir')
  compartirPublicacion(@Param('id') id: string, @Body() datos: CompartirPublicacionDto, @Req() pedido: any) {
    const enviadoPor = pedido.user.sub;
    return this.publicacionesService.compartirPublicacion(id, enviadoPor, datos.enviadoA);
  }


  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string, @Req() pedido: any) {
    const usuario = pedido.user.sub;
    return this.publicacionesService.findOne(id, usuario);
  }



  //borrar mi publicacion
  @UseGuards(AuthGuard)
  @Delete(':id/')
  borrar(@Param('id') id: string,@Req() pedido:any) {
    const usuario = pedido.user.sub;
    const tipo = pedido.user.tipo;
    return this.publicacionesService.borrar(id, usuario, tipo);
  }
}
