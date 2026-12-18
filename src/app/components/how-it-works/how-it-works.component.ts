
import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { SEOService } from '../../services/seo.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './how-it-works.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './how-it-works.component.css'
})
export class HowItWorksComponent {
  readonly #router = inject(Router);
  readonly #seoService = inject(SEOService);
  readonly #translationService = inject(TranslationService);

  constructor() {
    effect(() => {
      if (Object.keys(this.#translationService.t()).length > 0) {
        const title = this.#translationService.translate('howItWorks.seoTitle');
        const description = this.#translationService.translate('howItWorks.seoDescription');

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

