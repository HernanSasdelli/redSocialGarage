import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
export class Guardado {
  @Prop({ type: Types.ObjectId, ref: 'Publicacion', required: true })
  publicacion: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuario: Types.ObjectId;

  @Prop({ default: Date.now })
  fecha: Date;

  @Prop({ default: true })
  activo: boolean;
}

export const GuardadoSchema = SchemaFactory.createForClass(Guardado);

//para las que yo guardo, ya ordenadas por fecha
GuardadoSchema.index({ usuario: 1, fecha: -1, _id: -1 });
//para saber si ya la guarde
GuardadoSchema.index({ publicacion: 1, usuario: 1 });