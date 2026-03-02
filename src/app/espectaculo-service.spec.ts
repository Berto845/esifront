import { TestBed } from '@angular/core/testing';

import { EspectaculoService } from './espectaculo-service';

describe('EspectaculoService', () => {
  let service: EspectaculoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EspectaculoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
