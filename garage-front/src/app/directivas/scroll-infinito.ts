import { Directive, ElementRef, HostListener, inject, output } from '@angular/core';

@Directive({
  selector: '[appScrollInfinito]',
})
export class ScrollInfinito {

  llegoAlFinal = output<void>();

  private el = inject(ElementRef);

  @HostListener('window:scroll') alScrollear() {
    const posicion = this.el.nativeElement.getBoundingClientRect().top;
    if (posicion < window.innerHeight) {
      this.llegoAlFinal.emit();
    }
  }
}