import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CancelarCuentaComponent } from './cancelar-cuenta-component';

describe('CancelarCuentaComponent', () => {
  let component: CancelarCuentaComponent;
  let fixture: ComponentFixture<CancelarCuentaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CancelarCuentaComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CancelarCuentaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
