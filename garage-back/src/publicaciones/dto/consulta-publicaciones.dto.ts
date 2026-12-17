import { IsIn, IsInt, IsMongoId, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ConsultaPublicacionesDto {
  @IsOptional()
    @IsIn(['fecha', 'meGusta', 'guardados', 'compartidos'], {message:'El orden tiene que ser fecha, me gusta, guardados o compartidos'})
  orden?: string;

  @IsOptional()
  @IsMongoId({message:'El autor no es válido'})
  autor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({message:'El offset tiene que ser un número entero'})
  @Min(0, {message:'El offset no puede ser negativo'})
  offset?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({message:'El limit tiene que ser un número entero'})
  @Min(1, {message:'El limit tiene que ser al menos 1'})
  @Max(20, {message:'El limit no puede ser más de 20'})
  limit?: number;
}