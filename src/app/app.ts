import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter } from 'rxjs';

import { SidebarComponent } from './components/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent, MatIconModule, TranslocoPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class AppComponent {
  private readonly router = inject(Router);

  readonly isAuthPage = signal(true);
  /** On narrow screens the sidebar is a drawer; on wide screens this flag has no effect. */
  readonly navOpen = signal(false);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isAuthPage.set(event.urlAfterRedirects.startsWith('/login'));
        this.navOpen.set(false); // picking a page closes the drawer
      });
  }

  @HostListener('document:keydown.escape')
  closeNav(): void {
    this.navOpen.set(false);
  }
}
