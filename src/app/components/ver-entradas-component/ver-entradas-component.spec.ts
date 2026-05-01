import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerEntradasComponent } from './ver-entradas-component';

describe('VerEntradasComponent', () => {
  let component: VerEntradasComponent;
  let fixture: ComponentFixture<VerEntradasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerEntradasComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VerEntradasComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
