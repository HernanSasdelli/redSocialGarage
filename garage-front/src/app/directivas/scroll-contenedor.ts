import { Directive, ElementRef, HostListener, inject, output } from '@angular/core';

//como scroll infinito, pero escucha el scroll de la caja donde la pongo (no el de la ventana)
@Directive({
  selector: '[appScrollContenedor]',
})
export class ScrollContenedor {

  llegoAlFinal = output<void>();

  private el = inject(ElementRef);

  @HostListener('scroll') alScrollear() {
    const caja = this.el.nativeElement;
    //lo que baje + lo que se ve >= todo lo que tiene (con 10px de margen)
    if (caja.scrollTop + caja.clientHeight >= caja.scrollHeight - 10) {
      this.llegoAlFinal.emit();
    }
  }
}