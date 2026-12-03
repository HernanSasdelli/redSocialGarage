import { Directive, inject, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { Auth } from '../servicios/auth';

@Directive({
  selector: '[appSoloAdmin]',
})
export class SoloAdmin implements OnInit {

  private template = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);
  private auth = inject(Auth);

  ngOnInit() {
    if (this.auth.esAdmin()) {
      this.viewContainer.createEmbeddedView(this.template);
    } else {
      this.viewContainer.clear();
    }
  }
}