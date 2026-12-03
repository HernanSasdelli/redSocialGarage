import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { EstadisticasService } from './estadisticas.service';
import { RangoDto } from './dto/rango.dto';
import { AuthGuard } from '../guards/auth/auth.guard';
import { AdminGuard } from '../guards/admin/admin.guard';

@UseGuards(AuthGuard, AdminGuard)
@Controller('estadisticas')
export class EstadisticasController {
  constructor(private readonly estadisticasService: EstadisticasService) {}

  @Get('publicaciones-por-usuario')
  publicacionesPorUsuario(@Query() rango: RangoDto) {
    return this.estadisticasService.publicacionesPorUsuario(rango);
  }

  @Get('comentarios-por-dia')
  comentariosPorDia(@Query() rango: RangoDto) {
    return this.estadisticasService.comentariosPorDia(rango);
  }

  @Get('comentarios-por-publicacion')
  comentariosPorPublicacion(@Query() rango: RangoDto) {
    return this.estadisticasService.comentariosPorPublicacion(rango);
  }

  @Get('ingresos-por-usuario')
  ingresosPorUsuario(@Query() rango: RangoDto) {
    return this.estadisticasService.ingresosPorUsuario(rango);
  }

  @Get('visitas-por-usuario')
  visitasPorUsuario(@Query() rango: RangoDto) {
    return this.estadisticasService.visitasPorUsuario(rango);
  }

  @Get('me-gusta-por-dia')
  meGustaPorDia(@Query() rango: RangoDto) {
    return this.estadisticasService.meGustaPorDia(rango);
  }
}