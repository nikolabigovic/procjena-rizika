import {Component, Injector, OnInit, afterNextRender, inject, signal, computed} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {KlijentService} from '../../core/klijent/klijent';
import {KlijentPravnoLice} from '../../core/klijent/klijent.models';
import {Indikator} from '../../core/procjena/indikator';
import {IndikatorRizika, ProcjenaRizikaRequest, ProcjenaRizikaResponse} from '../../core/procjena/procjena.models';
import {Procjena} from '../../core/procjena/procjena';
import {DatePipe, DecimalPipe} from '@angular/common';
import {Router} from '@angular/router';

@Component({
  selector: 'app-nova-procjena',
  templateUrl: './nova-procjena.html',
  styleUrl: './nova-procjena.css',
  imports: [ReactiveFormsModule, DecimalPipe, DatePipe],
})
export class NovaProcjena implements OnInit {
  private fb = inject(FormBuilder);
  private klijentService = inject(KlijentService);
  private indikatorService = inject(Indikator);
  private router = inject(Router);
  private injector = inject(Injector);

  klijenti = signal<KlijentPravnoLice[]>([]);
  greska=signal<string | null>(null);
  indikatori = signal<IndikatorRizika[]>([]);
  private procjenaService = inject(Procjena);
  rezultat = signal<ProcjenaRizikaResponse | null>(null);
  salje = signal(false);

  form= this.fb.group({
    klijentPravnoLiceId: [null as number | null, Validators.required],
    ocjene: this.fb.array<number | null>([]),
    automatskiRizik:[false],
    obrazlozenje:[''],
  });

  // Koja je grupa trenutno otvorena (null = sve su sklopljene). Otvorena je najviše jedna.
  otvorenaGrupa = signal<number | null>(null);

  // Postaje true kad korisnik pokuša da sačuva nepotpunu procjenu - tada se označe neocijenjeni indikatori.
  prikaziNeocijenjene = signal(false);

  // Ocjene iz forme kao signal, da bi se napredak sam preračunavao pri svakoj promjeni.
  private ocjene = toSignal(this.form.controls.ocjene.valueChanges, {
    initialValue: [] as (number | null)[],
  });

  // Indikatori složeni po grupama. `i` je redni broj u form.controls.ocjene.
  grupe = computed(() => {
    const ocjene = this.ocjene();
    const mapa = new Map<number, {id: number; naziv: string; stavke: {ind: IndikatorRizika; i: number}[]}>();

    this.indikatori().forEach((ind, i) => {
      const id = ind.grupaFaktoraRizikaId;
      if (!mapa.has(id)) {
        mapa.set(id, {id, naziv: ind.grupaFaktoraRizikaNaziv, stavke: []});
      }
      mapa.get(id)!.stavke.push({ind, i});
    });

    return [...mapa.values()].map((g) => ({
      ...g,
      ocijenjeno: g.stavke.filter((s) => ocjene[s.i] != null).length,
      visoke: g.stavke.filter((s) => (ocjene[s.i] ?? 0) >= 4).length,
    }));
  });

  ukupno = computed(() => this.indikatori().length);
  ocijenjeno = computed(() => this.grupe().reduce((zbir, g) => zbir + g.ocijenjeno, 0));

  ngOnInit() {
    this.klijentService.getAll().subscribe({
      next: (lista )=>this.klijenti.set(lista),

      error:()=>this.greska.set("greska u unosu procjene")
    })

    this.indikatorService.getAll().subscribe({
      next: (lista) => {
        this.indikatori.set(lista)
        this.otvorenaGrupa.set(lista[0]?.grupaFaktoraRizikaId ?? null);
        for (const ind of lista) {
          this.form.controls.ocjene.push(this.fb.control<number | null>(null, Validators.required));
        }
      },
      error: () => this.greska.set('greska pri ucitavnajju indikatora!'),
    });
  }

  save(){
    if (this.form.controls.klijentPravnoLiceId.invalid) {
      this.greska.set('Izaberite klijenta sa liste.');
      this.skrolujDo('klijent');
      return;
    }

    const prviNeocijenjen = this.form.controls.ocjene.controls.findIndex((k) => k.invalid);
    if (prviNeocijenjen !== -1) {
      this.greska.set('Ocijenite preostale indikatore.');
      this.prikaziNeocijenjene.set(true);
      this.otvorenaGrupa.set(this.indikatori()[prviNeocijenjen].grupaFaktoraRizikaId);
      this.skrolujDo('indikator-' + prviNeocijenjen);
      return;
    }

    const auto = this.form.controls.automatskiRizik.value;
    const obrazlozenje = this.form.controls.obrazlozenje.value?.trim();

    if (auto && !obrazlozenje) {
      this.greska.set('Unesite obrazloženje za ručno postavljen visok rizik.');
      this.skrolujDo('obrazlozenje');
      return;
    }

    const v = this.form.getRawValue();

    const request: ProcjenaRizikaRequest = {
      klijentPravnoLiceId: v.klijentPravnoLiceId!,
      obrazlozenje: obrazlozenje || null,
      automatskiRizik:auto ?? false,
      listaOcjena: this.indikatori().map((ind, i)=> ({
        indikatorRizikaId:ind.id,
        ocjena: v.ocjene[i]!,
      })),


    };

    this.greska.set(null);
    this.salje.set(true);

    this.procjenaService.create(request).subscribe({
      next:(odgovor)=>{
        this.rezultat.set(odgovor);
        this.salje.set(false);
        this.router.navigate([`klijenti`]);
      },
      error:()=> {
        this.greska.set("greska pri cuvanju procjene!");
        this.salje.set(false);
      }

    });
  }



  otvoriZatvori(grupaId: number) {
    this.otvorenaGrupa.update((otvorena) => (otvorena === grupaId ? null : grupaId));
  }

  otvoriGrupu(grupaId: number) {
    this.otvorenaGrupa.set(grupaId);
    this.skrolujDo('grupa-' + grupaId);
  }

  // Čeka da Angular iscrta promjenu (npr. tek otvorenu grupu), pa tek onda skroluje do elementa.
  private skrolujDo(id: string) {
    afterNextRender(
      () => document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'}),
      {injector: this.injector},
    );
  }

  // Čim korisnik nešto promijeni, stara poruka više ne važi.
  // Dok indikatori nisu učitani poruka ostaje, jer tada objašnjava zašto je stranica prazna.
  ocistiGresku() {
    if (this.ukupno()) {
      this.greska.set(null);
    }
  }

  postaviSve(ocjena: number) {
    this.ocistiGresku();
    const ocjene = this.form.controls.ocjene;
    ocjene.setValue(ocjene.controls.map(() => ocjena));
  }

  postaviGrupu(stavke: {i: number}[], ocjena: number) {
    this.ocistiGresku();
    for (const s of stavke) {
      this.form.controls.ocjene.at(s.i).setValue(ocjena);
    }
  }

  // Ocjene prije uključivanja ručnog visokog rizika, da se vrate ako se korisnik predomisli.
  private prethodneOcjene: (number | null)[] = [];

  promijeniAutomatskiRizik() {
    const ocjene = this.form.controls.ocjene;
    if (this.form.controls.automatskiRizik.value) {
      this.prethodneOcjene = ocjene.getRawValue();
      this.postaviSve(5);
      this.otvorenaGrupa.set(null);
    } else {
      ocjene.setValue(this.prethodneOcjene);
    }
  }

  razlozi = [
    'Klijent ili povezano lice je politički eksponirano lice (PEP).',
    'Nije moguće pouzdano utvrditi stvarnog vlasnika.',
    'Klijent posluje sa visokorizičnim zemljama ili jurisdikcijama.',
    'Postoji sumnja na pranje novca ili finansiranje terorizma.',
    'Negativne informacije o klijentu iz javnih izvora.',
    'Neuobičajene ili složene transakcije bez jasne ekonomske svrhe.',
  ];

  // Tekst koji se vidi u listi. PIB je jedinstven unutar firme, pa su i ovi tekstovi jedinstveni.
  opisKlijenta(k: KlijentPravnoLice) {
    return `${k.naziv} - PIB ${k.pib}`;
  }

  // Polje sadrži tekst, a backendu treba id. Zato po tekstu (ili samo PIB-u) nalazimo klijenta.
  // Ako nema poklapanja, id je null i forma ostaje nevalidna.
  izaberiKlijenta(unos: string) {
    const tekst = unos.trim();
    const klijent = this.klijenti().find((k) => k.pib === tekst || this.opisKlijenta(k).trim() === tekst);
    this.form.controls.klijentPravnoLiceId.setValue(klijent?.id ?? null);
  }

  izaberiRazlog(razlog:string){
    this.form.controls.obrazlozenje.setValue(razlog);
  }
}
