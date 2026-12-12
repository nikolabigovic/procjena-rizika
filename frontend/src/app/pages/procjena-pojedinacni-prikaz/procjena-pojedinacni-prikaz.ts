import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {catchError, forkJoin, of} from 'rxjs';
import {IndikatorOcjenaResponse, IndikatorRizika, ProcjenaRizikaResponse} from '../../core/procjena/procjena.models';
import {Procjena} from '../../core/procjena/procjena';
import {Indikator} from '../../core/procjena/indikator';
import {DatePipe, DecimalPipe} from '@angular/common';

@Component({
  imports: [DatePipe,DecimalPipe,RouterLink],
  selector: 'app-procjena-pojedinacni-prikaz',
  styleUrl: './procjena-pojedinacni-prikaz.css',
  templateUrl: './procjena-pojedinacni-prikaz.html',
})
export class ProcjenaPojedinacniPrikaz implements OnInit {

  private route = inject(ActivatedRoute);

  private procjenaService= inject(Procjena);
  private indikatorService = inject(Indikator);

  procjena = signal<ProcjenaRizikaResponse | null >(null);
  greska = signal<string | null>(null);
  private indikatori = signal<IndikatorRizika[]>([]);

  // Koja je grupa otvorena (null = sve su sklopljene).
  otvorenaGrupa = signal<number | null>(null);

  // Opsezi ukupnog rizika, isti kao u klasifikacijaRizika() na backendu.
  // Širina obojenog dijela skale je udio opsega u maksimumu (5 x 5 x 5 = 125).
  readonly maxRizik = 125;
  readonly opsezi = [
    {nivo: 1, od: 0, do: 5},
    {nivo: 2, od: 5, do: 20},
    {nivo: 3, od: 20, do: 50},
    {nivo: 4, od: 50, do: 95},
    {nivo: 5, od: 95, do: 125},
  ];

  // Ocjena iz procjene nema podatak o grupi, pa grupu nalazimo preko id-a indikatora.
  grupe = computed(() => {
    const indikatorPoId = new Map(this.indikatori().map((ind) => [ind.id, ind]));
    const mapa = new Map<number, {id: number; naziv: string; ocjene: IndikatorOcjenaResponse[]}>();

    for (const o of this.procjena()?.ocjene ?? []) {
      const ind = indikatorPoId.get(o.indikatorRizikaId);
      const id = ind?.grupaFaktoraRizikaId ?? 0;
      if (!mapa.has(id)) {
        mapa.set(id, {id, naziv: ind?.grupaFaktoraRizikaNaziv ?? 'Indikatori', ocjene: []});
      }
      mapa.get(id)!.ocjene.push(o);
    }

    return [...mapa.values()]
      .sort((a, b) => a.id - b.id)
      .map((g) => ({
        ...g,
        ocjene: g.ocjene.sort((a, b) => b.ocjena - a.ocjena), // najrizičnije prve
        prosjek: g.ocjene.reduce((zbir, o) => zbir + o.ocjena, 0) / g.ocjene.length,
        visoke: g.ocjene.filter((o) => o.ocjena >= 4).length,
      }));
  });

  ngOnInit() {
    // Čeka oba odgovora. Ako padne samo lista indikatora, procjena se svejedno prikaže, ali u jednoj grupi.
    forkJoin({
      procjena: this.procjenaService.getById(Number(this.route.snapshot.paramMap.get('id'))),//:D
      indikatori: this.indikatorService.getAll().pipe(catchError(() => of([] as IndikatorRizika[]))),
    }).subscribe({
      next: ({procjena, indikatori}) => {
        this.indikatori.set(indikatori);
        this.procjena.set(procjena);
      },
      error:() => this.greska.set("greska pri ucitavanju pojedinacne procjene "),
    });

  }

  otvoriZatvori(grupaId: number) {
    this.otvorenaGrupa.update((otvorena) => (otvorena === grupaId ? null : grupaId));
  }
}
