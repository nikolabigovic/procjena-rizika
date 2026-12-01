import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {AuthService} from './auth-service';
import {map} from 'rxjs';
import {environment} from '../../../environments/environment';

const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.getBannerInfo().pipe(
    map(korisnik =>{
      if(korisnik.roleNaziv=="ADMIN"){
        return true
      }
      else return router.createUrlTree([`${environment.apiUrl}/klijenti`])
    })
  )
};
export default adminGuard
