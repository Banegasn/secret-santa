import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';

import { Router, RouterLink } from '@angular/router';
import { SEOService } from '../../services/seo.service';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './about.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './about.component.css'
})
export class AboutComponent {
  readonly #router = inject(Router);
  readonly #seoService = inject(SEOService);
  readonly #translationService = inject(TranslationService);

  constructor() {
    effect(() => {
      if (Object.keys(this.#translationService.t()).length > 0) {
        const title = this.#translationService.translate('about.seoTitle');
        const description = this.#translationService.translate('about.seoDescription');

        this.#seoService.updateSEO({
          title,
          description
        });
      }
    });
  }

  goHome(): void {
    this.#router.navigate(['/']);
  }
}

