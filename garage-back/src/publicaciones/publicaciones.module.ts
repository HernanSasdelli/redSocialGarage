import { Module } from '@nestjs/common';
import { PublicacionesService } from './publicaciones.service';
import { PublicacionesController } from './publicaciones.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Publicacion, PublicacionSchema } from './entities/publicacion.entity';
import { ArchivosModule } from '../archivos/archivos.module';

import { ConsultasModule } from '../consultas/consultas.module';
import { Comentario, ComentarioSchema } from '../comentarios/entities/comentario.entity';

import { Guardado, GuardadoSchema } from './entities/guardado.entity';
import { Compartido, CompartidoSchema } from './entities/compartido.entity';

@Module({
  imports: [MongooseModule.forFeature([{ name: Publicacion.name, schema: PublicacionSchema },
  { name: Comentario.name, schema: ComentarioSchema },
  { name: Guardado.name, schema: GuardadoSchema }, 
  { name: Compartido.name, schema: CompartidoSchema },]),
  
  ArchivosModule, ConsultasModule],

  controllers: [PublicacionesController],
  providers: [PublicacionesService],
})
export class PublicacionesModule {}
