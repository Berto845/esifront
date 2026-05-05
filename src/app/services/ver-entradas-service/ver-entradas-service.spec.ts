import { TestBed } from '@angular/core/testing';

import { VerEntradasService } from './ver-entradas-service';

describe('VerEntradasService', () => {
  let service: VerEntradasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VerEntradasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
