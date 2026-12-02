import {Component, inject, OnInit, signal} from '@angular/core';
import { KorisnikService} from '../../core/korisnik/korisnik';
import {Firma, Korisnik} from '../../core/korisnik/korisnik.models';
import {switchMap} from 'rxjs';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
})
export class Admin  implements OnInit {
  private korisnikService= inject(KorisnikService);

  korisnici = signal<Korisnik[]>([]);
  greska = signal<string | null>(null);
  firma = signal<Firma | null>(null);

  ngOnInit() {
    this.korisnikService.getAll().subscribe({
      next: (lista)=>this.korisnici.set(lista),
      error:()=> this.greska.set("doslo je do greske pri ucitavanju korisnika")
    })

    this.korisnikService.getMe().pipe(
      switchMap(korisnik =>this.korisnikService.getFirma(korisnik.firmaId))).subscribe({
      next: (firma) => this.firma.set(firma),
      error: () => this.greska.set('greksa u ucitavanju firme')
    })
  }
}
