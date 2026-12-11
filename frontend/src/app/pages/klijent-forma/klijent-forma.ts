import {ChangeDetectorRef, Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {KlijentService} from '../../core/klijent/klijent';
import {KlijentFizickoLiceRequest, KlijentPravnoLiceRequest, STATUSI_FIZICKOG_LICA} from '../../core/klijent/klijent.models';
import {FizickoLice} from '../../core/klijent/fizicko-lice';
import {forkJoin, Observable} from 'rxjs';
import {AuthService} from '../../core/auth/auth-service';
import {toSignal} from '@angular/core/rxjs-interop';
import {SifreService} from '../../core/sifre/sifre';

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

  private sifreService = inject(SifreService);
  listaSifri = toSignal(this.sifreService.getAll(), {initialValue: []}); //da ako se dugo ceka za listu da ne izbaci gresku

  statusi = STATUSI_FIZICKOG_LICA;


  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  public id: number | null = null;

  private obrisanaLica: number[] = []; // id-jevi postojecih lica koja je korisnik uklonio iz forme

  private napraviLice() {
    return this.fb.group({
      id: [null as number | null], // null = novo lice, broj = lice koje vec postoji u bazi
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
    const id = this.form.controls.fizickaLica.at(i).value.id;
    if (id) {
      this.obrisanaLica.push(id); // lice postoji u bazi -> obrisace se tek na "Sacuvaj"
    }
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

    const zahtjevi: Observable<unknown>[] = lica.map((l) => {
      const request: KlijentFizickoLiceRequest = {
        ime: l.ime ?? '',
        prezime: l.prezime ?? '',
        maticniBr: l.maticniBr ?? '',
        datumRodjenja: l.datumRodjenja ?? '',
        mjestoPrebivalista: l.mjestoPrebivalista ?? '',
        isPel: l.isPel ?? false,
        statusId: l.statusId ?? 1,
        pravnoLiceId: pravnoLiceId,
      };
      // lice vec postoji u bazi -> update, novo lice -> create
      return l.id
        ? this.fizickoLiceService.update(l.id, request)
        : this.fizickoLiceService.create(request);
    });

    // lica koja su postojala u bazi, a korisnik ih je uklonio iz forme
    for (const id of this.obrisanaLica) {
      zahtjevi.push(this.fizickoLiceService.deleteById(id));
    }

    // forkJoin sa praznim nizom nikad ne pozove next, zato ovdje odmah idemo nazad
    if (zahtjevi.length === 0) {
      this.router.navigate(['/klijenti']);
      return;
    }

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

      this.fizickoLiceService.getByPravnoLiceId(this.id).subscribe({
        next: (lica) => {
          for (const lice of lica) {
            const grupa = this.napraviLice(); // prazna grupa sa svim validatorima
            grupa.patchValue(lice);           // popuni je podacima iz baze (ukljucujuci id)
            this.form.controls.fizickaLica.push(grupa);
          }
          // aplikacija je zoneless: FormArray nije signal, pa Angularu moramo reci da ponovo iscrta stranicu
          this.cdr.markForCheck();
        },
        error: () => this.greska.set('Greska pri ucitavanju fizickih lica'),
      });

    }
  }

}
