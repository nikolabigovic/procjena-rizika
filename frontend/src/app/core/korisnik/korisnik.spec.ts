import { TestBed } from '@angular/core/testing';
import { Korisnik } from './korisnik';

describe('Korisnik', () => {
  let service: Korisnik;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Korisnik);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
