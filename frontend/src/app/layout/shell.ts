import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../core/auth/auth-service';
import {environment} from '../../environments/environment';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private authService = inject(AuthService);

  logOut(){
    this.authService.logout();
    this.router.navigate(['/prijava']);

  }
  // Prikaz naslova iz `data.naslov` aktivne rute (samo za prikaz).
  protected readonly naslov = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let s = this.router.routerState.snapshot.root;
        while (s.firstChild) s = s.firstChild;
        return (s.data?.['naslov'] as string | undefined) ?? '';
      }),
    ),
    { initialValue: '' },
  );

  protected readonly bannerInfo=toSignal(
    this.authService.getBannerInfo(

    )
  )
}
