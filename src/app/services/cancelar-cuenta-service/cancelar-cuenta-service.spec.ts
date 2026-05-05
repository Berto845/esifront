import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { CancelarCuentaService } from './cancelar-cuenta-service';

describe('CancelarCuentaService', () => {
  let service: CancelarCuentaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CancelarCuentaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
