import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AdminGuard implements CanActivate {

    canActivate(context: ExecutionContext) {
    const pedido = context.switchToHttp().getRequest();
    const usuario = pedido.user;

    if (usuario.tipo !== 'admin') {
      throw new ForbiddenException('Solo para administradores');
    }
    return true;
  }
}
