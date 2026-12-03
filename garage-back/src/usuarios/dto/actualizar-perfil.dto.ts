import { IsNotEmpty, IsOptional, IsString, MaxLength, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ActualizarPerfilDto {
  @IsString({message:'El nombre tiene que ser texto'})
  @IsNotEmpty({ message: 'El nombre es obligatorio'})
  nombre: string;

  @IsString({message:'El apellido tiene que ser texto'})
  @IsNotEmpty({ message: 'El apellido es obligatorio'})
  apellido: string;

  @IsOptional()
  @IsString({message:'La descripción tiene que ser texto'})
  @MaxLength(140, {message:'La descripción puede tener hasta 140 caracteres'})
  descripcion?: string;

  @IsOptional()
  foto?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({message:'El número tiene que ser entero'})
  @Min(0, {message:'El número va de 0 a 99'})
  @Max(99, {message:'El número va de 0 a 99'})
  numero?: number;
}