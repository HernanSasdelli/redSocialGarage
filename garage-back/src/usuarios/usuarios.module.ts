import { Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { UsuariosController } from './usuarios.controller';

import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from './entities/usuario.entity';
import { ArchivosModule } from '../archivos/archivos.module';
import { ConsultasModule } from '../consultas/consultas.module';


@Module({

  imports: [MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]), ArchivosModule, ConsultasModule],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {

  
}
