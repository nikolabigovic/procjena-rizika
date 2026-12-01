import {Component, inject, OnInit, signal} from '@angular/core';

import {Procjena} from '../../core/procjena/procjena';
import {ProcjenaRizikaResponse} from '../../core/procjena/procjena.models';

import {DatePipe, DecimalPipe} from '@angular/common';
import {ActivatedRoute, RouterLink} from '@angular/router';

@Component({
  selector: 'app-istorija',
  imports: [ DecimalPipe, DatePipe, RouterLink],
  templateUrl: './istorija.html',
})
export class Istorija implements OnInit {
  private procjenaService= inject(Procjena);

  private route = inject(ActivatedRoute);

  procjene = signal<ProcjenaRizikaResponse[]>([]);
  greska=signal<string | null>(null);

  ngOnInit(){

    if(this.route.snapshot.params['id']){  //ako u url nema id parametra prikazuje istoriju svih procjena, tj strainca istorija, a ako ima daje istoriju samo tog klijenta :DD
      this.procjenaService.getPoslednjeByKlijentId(Number(this.route.snapshot.paramMap.get('id'))).subscribe({
        next:(lista)=>this.procjene.set(lista),
        error:() => this.greska.set('Greska pri ucitavanju istorije procjena')})
    }
    else {
      this.procjenaService.getPoslednje().subscribe({
        next:(lista)=>this.procjene.set(lista),
        error:() => this.greska.set('Greska pri ucitavanju istorije procjena')})
    }



  }
}
