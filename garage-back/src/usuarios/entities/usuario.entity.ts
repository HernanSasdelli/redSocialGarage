import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema()
export class Usuario {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  apellido: string;

  @Prop({ required: true, unique: true })
  correo: string;

  @Prop({ required: true, unique: true })
  usuario: string;

  @Prop({ required: true })
  clave: string;

  @Prop({ required: true })
  fechaNacimiento: Date;

  @Prop({ default: '' })
  descripcion: string;

  @Prop({ default: '' })
  foto: string;

  @Prop({ default: 'usuario' })
  tipo: string;

  @Prop({ default: true })
  habilitado: boolean;
  
//para los registros de ingresos, guardo un array de fechas, cada vez que se loguea se agrega la fecha al array
  @Prop({ type: [Date], default: [] })
  registroIngresos: Date[];

  @Prop({ type: [Date], default: [] })
  registroVisitas: Date[];
  
  //el capricho
  @Prop({ default: 9 })
  numero: number;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);