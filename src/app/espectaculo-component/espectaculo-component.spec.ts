import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EspectaculoComponent } from './espectaculo-component';

describe('EspectaculoComponent', () => {
  let component: EspectaculoComponent;
  let fixture: ComponentFixture<EspectaculoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EspectaculoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EspectaculoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
