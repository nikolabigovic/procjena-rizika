import {Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {ProcjenaRizikaResponse} from '../../core/procjena/procjena.models';
import {Procjena} from '../../core/procjena/procjena';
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

  procjena = signal<ProcjenaRizikaResponse | null >(null);
  greska = signal<string | null>(null);

  ngOnInit() {
    this.procjenaService.getById(Number(this.route.snapshot.paramMap.get('id'))).subscribe({//:D
      next:(pr)=>this.procjena.set(pr),
      error:() => this.greska.set("greska pri ucitavanju pojedinacne procjene "),
    });

  }
}
