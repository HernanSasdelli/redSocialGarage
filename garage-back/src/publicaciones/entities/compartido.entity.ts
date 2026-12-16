import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
export class Compartido {
  @Prop({ type: Types.ObjectId, ref: 'Publicacion', required: true })
  publicacion: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  enviadoPor: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  enviadoA: Types.ObjectId;

  @Prop({ default: Date.now })
  fecha: Date;
}

export const CompartidoSchema = SchemaFactory.createForClass(Compartido);

//para las que me mandaron a mi, ya ordenadas por fecha
CompartidoSchema.index({ enviadoA: 1, fecha: -1, _id: -1 });