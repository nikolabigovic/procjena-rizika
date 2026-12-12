import { TestBed } from '@angular/core/testing';
import { SifreService } from './sifre';

describe('Sifre', () => {
  let service: SifreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SifreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
