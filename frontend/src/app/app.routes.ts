import { Routes } from '@angular/router';
import { Shell } from './layout/shell';
import { Prijava } from './pages/prijava/prijava';
import { Klijenti } from './pages/klijenti/klijenti';
import { KlijentForma } from './pages/klijent-forma/klijent-forma';
import { NovaProcjena } from './pages/nova-procjena/nova-procjena';
import { Istorija } from './pages/istorija/istorija';
import { Izlozenost } from './pages/izlozenost/izlozenost';
import { Admin } from './pages/admin/admin';
import {authGuard} from './core/auth/auth-guard';
import {Registracija} from './pages/registracija/registracija';
import {Pocetna} from './pages/pocetna/pocetna';
import {ProcjenaPojedinacniPrikaz} from './pages/procjena-pojedinacni-prikaz/procjena-pojedinacni-prikaz';
import adminGuard from './core/auth/admin-guard';

// Rute služe samo da se može kliktati između ekrana dizajna.
// `data.naslov` je tekst koji se prikazuje u plavoj gornjoj traci.
export const routes: Routes = [
  { path: 'prijava', component: Prijava },
  {path: 'registracija', component: Registracija},
  {path: 'pocetna', component: Pocetna},
  {path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'klijenti' },
      { path: 'klijenti', component: Klijenti, data: { naslov: 'Klijenti' } },
      { path: 'klijenti/novi', component: KlijentForma, data: { naslov: 'Novi klijent' } },
      { path: 'procjena/nova', component: NovaProcjena, data: { naslov: 'Nova procjena rizika' } },
      { path: 'istorija', component: Istorija, data: { naslov: 'Istorija procjena' } },
      { path: 'izlozenost', component: Izlozenost, data: { naslov: 'Ukupna izloženost obveznika' } },
      { path: 'admin', component: Admin,canActivate:[adminGuard], data: { naslov: 'Administracija' } },
      {path: 'procjena/prikaz/:id', component: ProcjenaPojedinacniPrikaz, data: { naslov: 'Pregled procjene' } },
      {path: 'klijenti/:id/procjene', component: Istorija, data: { naslov: 'Istorija procjena klijenta' } },
      {path: 'klijenti/:id/edit',component: KlijentForma,data: { naslov: 'Editovanje Klijenta' } },
    ],
  },
  { path: '**', redirectTo: '' },
];
