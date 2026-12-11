import {Component, inject, OnInit, signal} from '@angular/core';
import { KorisnikService} from '../../core/korisnik/korisnik';
import {Firma, Korisnik} from '../../core/korisnik/korisnik.models';
import {switchMap} from 'rxjs';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {RegisterFirmaRequest} from '../../core/auth/auth.models';
import {SifreService} from '../../core/sifre/sifre';
import {toSignal} from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  imports:[ReactiveFormsModule, ReactiveFormsModule],
})
export class Admin  implements OnInit {
  private korisnikService= inject(KorisnikService);
  private forma = inject(FormBuilder);
  private sifreService = inject(SifreService);
  listaSifri= toSignal(this.sifreService.getAll(), {initialValue: []});

  korisnici = signal<Korisnik[]>([]);
  greska = signal<string | null>(null);
  firma = signal<Firma | null>(null);


  firmaForm= this.forma.group({
    nazivFirme:['', [Validators.required, Validators.maxLength(200)]],
    sjediste:['', Validators.required],
    pib:['', Validators.required],
    sifraDjelatnosti:['', Validators.required],
    telefon:[''],
    datumOsnivanja:[''],
    email:['', Validators.email],
    posljedice:[4, [Validators.required, Validators.min(1), Validators.max(5)]],

  })

  sacuvaj():void{
    const f = this.firmaForm.getRawValue();
    const firma: RegisterFirmaRequest={
      nazivFirme: f.nazivFirme ??'',
      sjediste: f.sjediste ?? '',
      pib: f.pib ?? '',
      sifraDjelatnosti: f.sifraDjelatnosti ??'',
      datumOsnivanja: f.datumOsnivanja || null,
      telefon:  f.telefon ??'',
      email: f.email ??'',
      posljedice: f.posljedice ?? 4,
    };

    this.korisnikService.updateFirma(this.firma()!.id, firma).subscribe({
      next: (firma)=>this.firmaForm.patchValue(firma),
      error: (greska)=>this.greska.set("greska pri update-u firme"),
    })


  }








  ngOnInit() {
    this.korisnikService.getAll().subscribe({
      next: (lista)=>this.korisnici.set(lista),
      error:()=> this.greska.set("doslo je do greske pri ucitavanju korisnika")
    })

    this.korisnikService.getMe().pipe(
      switchMap(korisnik =>this.korisnikService.getFirma(korisnik.firmaId))).subscribe({
      next: (firma) =>{
        this.firma.set(firma);
        this.firmaForm.patchValue(firma)},
      error: () => this.greska.set('greksa u ucitavanju firme')
    })
  }
}
