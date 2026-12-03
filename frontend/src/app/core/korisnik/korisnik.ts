import {inject, Service} from '@angular/core';
import {Observable} from 'rxjs';
import {KlijentPravnoLice} from '../klijent/klijent.models';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Firma, Korisnik} from './korisnik.models';
import {RegisterFirmaRequest} from '../auth/auth.models';

@Service()
export class KorisnikService {

  private http=inject(HttpClient);
  private readonly url=`${environment.apiUrl}/korisnik`;

  getAll(): Observable<Korisnik[]>{
    return this.http.get<Korisnik[]>(`${this.url}/all`);
  }

  getMe(): Observable<Korisnik>{
    return this.http.get<Korisnik>(`${this.url}/me`);
  }

  getFirma(id: number): Observable<Firma>{
    return this.http.get<Firma>(`${environment.apiUrl}/firma/${id}`);
  }

  updateFirma(id: number, firma: RegisterFirmaRequest){//koristim isti model kao za registraciju jer se podudara sa request dto-om
    return this.http.put<Firma>(`${environment.apiUrl}/firma/${id}`, firma);
}
}
