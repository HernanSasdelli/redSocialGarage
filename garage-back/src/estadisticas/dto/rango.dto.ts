import { IsDateString } from 'class-validator';

export class RangoDto {
  @IsDateString({}, {message:'La fecha desde no es válida'})
  desde: string;

  @IsDateString({}, {message:'La fecha hasta no es válida'})
  hasta: string;
}