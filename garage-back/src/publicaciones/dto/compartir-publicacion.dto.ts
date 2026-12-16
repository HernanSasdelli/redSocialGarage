import { IsMongoId } from 'class-validator';

export class CompartirPublicacionDto {
  @IsMongoId({message:'El usuario no es válido'})
  enviadoA: string;
}