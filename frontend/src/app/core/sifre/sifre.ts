import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {SifreDjelatnosti} from './sifre.models';
import {environment} from '../../../environments/environment';

@Service()
export class SifreService {

  private http=inject(HttpClient);

  getAll(): Observable<SifreDjelatnosti[]>{
    return this.http.get<SifreDjelatnosti[]>(`${environment.apiUrl}/sifre-djelatnosti`);
  }
}
