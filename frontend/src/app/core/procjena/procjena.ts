import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {IzlozenostDashboard, ProcjenaRizikaRequest, ProcjenaRizikaResponse} from './procjena.models';
import {Observable} from 'rxjs';

@Service()
export class Procjena {
  private http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pr`;


  create(request: ProcjenaRizikaRequest): Observable<ProcjenaRizikaResponse> {
    return this.http.post<ProcjenaRizikaResponse>(this.url, request,)
  }

  getPoslednje(): Observable<ProcjenaRizikaResponse[]> {
    return this.http.get<ProcjenaRizikaResponse[]>(`${this.url}/poslednje`);
  }

  getDashboard(): Observable<IzlozenostDashboard> {
    return this.http.get<IzlozenostDashboard>(`${environment.apiUrl}/izlozenost/dashboard`);
  }

  getById(id:number): Observable<ProcjenaRizikaResponse> {
    return this.http.get<ProcjenaRizikaResponse>(`${environment.apiUrl}/pr/${id}`);
  }

  getPoslednjeByKlijentId(klijentId: number): Observable<ProcjenaRizikaResponse[]>{
    return this.http.get<ProcjenaRizikaResponse[]>(`${environment.apiUrl}/pr/kl/${klijentId}`);
  }

  deleteById(id:number){
    return this.http.delete(`${environment.apiUrl}/pr/${id}`);
}

  // getPoslednje(klijentId: number): number{
  //   return this.http.get<number>()

}
