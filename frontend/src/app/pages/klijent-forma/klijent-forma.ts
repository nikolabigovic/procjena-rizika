import {Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {KlijentService} from '../../core/klijent/klijent';
import {KlijentPravnoLiceRequest, STATUSI_FIZICKOG_LICA} from '../../core/klijent/klijent.models';
import {FizickoLice} from '../../core/klijent/fizicko-lice';
import {forkJoin} from 'rxjs';
import {AuthService} from '../../core/auth/auth-service';
import {toSignal} from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-klijent-forma',
  imports: [RouterLink, ReactiveFormsModule, ReactiveFormsModule],
  templateUrl: './klijent-forma.html',
})
export class KlijentForma implements OnInit {
  private fb = inject(FormBuilder);
  private klijentService = inject(KlijentService);
  private router = inject(Router);
  greska = signal<string | null>("")
  private fizickoLiceService = inject(FizickoLice)
  private authService = inject(AuthService);
  bannerInfo=toSignal(this.authService.getBannerInfo());

  statusi = STATUSI_FIZICKOG_LICA;


  private route = inject(ActivatedRoute);

  public id: number | null = null;

  private napraviLice() {
    return this.fb.group({
      ime: ['', [Validators.required, Validators.maxLength(100)]],
      prezime: ['', [Validators.required, Validators.maxLength(100)]],
      maticniBr: ['', [Validators.required, Validators.pattern(/^\d{13}$/)]],
      datumRodjenja: ['', Validators.required],
      mjestoPrebivalista: ['', Validators.maxLength(255)],
      statusId: [1, Validators.required],
      isPel: [false],
    });
  }

  form = this.fb.group({
    naziv: ['', [Validators.required, Validators.maxLength(255)]],
    sjediste: ['', [Validators.required, Validators.maxLength(255)]],
    pib: ['', [Validators.required, Validators.maxLength(20)]],
    sifraDjelatnosti: ['', [Validators.required, Validators.maxLength(20)]],
    datumOsnivanjaFirme: [''],
    datumUPO: [''],
    telefon: [''],
    razlogPoslovnogOdnosa: ['', Validators.maxLength(300)],
    email: ['', [Validators.email, Validators.maxLength(100)]],
    resident: [true],
    fizickaLica: this.fb.array([this.napraviLice()])
  });

  sacuvaj() {
    const v = this.form.getRawValue();


    const klijent: KlijentPravnoLiceRequest = {
      naziv: v.naziv ?? '',
      sjediste: v.sjediste ?? '',
      pib: v.pib ?? '',
      sifraDjelatnosti: v.sifraDjelatnosti ?? '',
      telefon: v.telefon ?? '',
      email: v.email ?? '',
      razlogPoslovnogOdnosa: v.razlogPoslovnogOdnosa ?? '',

      datumOsnivanjaFirme: v.datumOsnivanjaFirme || null,
      datumUPO: v.datumUPO || null,
      resident: v.resident ?? true
    };
    if(this.id){

      this.klijentService.update(this.id, klijent).subscribe({
        next: (klijent) => this.sacuvajLica(klijent.id),
        error:(greska) => this.greska.set("Doslo je do greske u update-u")
      })
    }
    else{
    this.klijentService.create(klijent).subscribe({
      next: (sacuvan) => this.sacuvajLica(sacuvan.id),
      error: () => this.greska.set('Greška pri čuvanju klijenta.'),
    });}
  }

  dodajLice() {
    this.form.controls.fizickaLica.push(this.napraviLice());
  }

  ukloniLice(i: number) {
    this.form.controls.fizickaLica.removeAt(i);
  }

  obrisiKlijenta():void{
    if (!this.id){
      this.router.navigate(['klijent']);
    }
    else{
        if(confirm("Da li ste sigurni? Brisanjem klijenta se brisu njegova fizicka lica i procjene!")){
        this.klijentService.deleteById(this.id).subscribe({
          next:()=> this.router.navigate(['klijenti']),
          error:()=> this.greska.set("greska pri brisanju klijenta.")
        });
      }
    else return;
    }

  }

  private sacuvajLica(pravnoLiceId: number) {
    const lica = this.form.getRawValue().fizickaLica;

    if (lica.length === 0) {
      this.router.navigate(['/klijenti']);
      return;
    }

    const zahtjevi = lica.map((l) =>
      this.fizickoLiceService.create({
        ime: l.ime ?? '',
        prezime: l.prezime ?? '',
        maticniBr: l.maticniBr ?? '',
        datumRodjenja: l.datumRodjenja ?? '',
        mjestoPrebivalista: l.mjestoPrebivalista ?? '',
        isPel: l.isPel ?? false,
        statusId: l.statusId ?? 1,
        pravnoLiceId: pravnoLiceId,
      })
    );

    forkJoin(zahtjevi).subscribe({
      next: () => this.router.navigate(['/klijenti']),
      error: () => this.greska.set('Klijent je sačuvan, ali fizička lica nisu. Provjerite matične brojeve.'),
    });

  }

  ngOnInit() {
    if(this.route.snapshot.paramMap.get('id')){
      this.id=Number(this.route.snapshot.paramMap.get('id'));

      this.form.controls.fizickaLica.clear(); //prazni polja za fizicka lica

      this.form.controls.pib.disable();//pib se ne mjenja!

      this.klijentService.getById(this.id).subscribe({
        next: (klijent) =>
          this.form.patchValue(klijent),
        error:(greska)=>this.greska.set('Greska pri ucitavanju zeljenog klijenta'),
      })

    }
  }

}
