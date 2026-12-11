import { TestBed } from '@angular/core/testing';
import { Sifre } from './sifre';

describe('Sifre', () => {
  let service: Sifre;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Sifre);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
