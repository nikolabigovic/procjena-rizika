import {Component, inject, OnInit, signal} from '@angular/core';

import {Procjena} from '../../core/procjena/procjena';
import {ProcjenaRizikaResponse} from '../../core/procjena/procjena.models';

import {DatePipe, DecimalPipe} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';

@Component({
  selector: 'app-istorija',
  imports: [ DecimalPipe, DatePipe, RouterLink],
  templateUrl: './istorija.html',
})
export class Istorija implements OnInit {
  private procjenaService= inject(Procjena);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private url = this.router.url;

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

  // Isto pravilo kao na backendu: procjena se moze izbrisati samo u prvih 7 dana.
  mozeBrisati(p: ProcjenaRizikaResponse): boolean {
    const rok = new Date(p.datumProcjene);
    rok.setDate(rok.getDate() + 7);
    return new Date() <= rok;
  }

  obrisi(id:number){
       if(confirm("Da li ste sigurni da zelite da izbriste procjenu?")){
         this.procjenaService.deleteById(id).subscribe({
           next:() => window.location.reload(),
           error:() =>this.greska.set("greska pri brisanju procjene")
      })}
      else window.location.reload();

}




  }
