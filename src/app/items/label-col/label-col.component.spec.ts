import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LabelColComponent } from './label-col.component';

describe('LabelColComponent', () => {
  let component: LabelColComponent;
  let fixture: ComponentFixture<LabelColComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabelColComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LabelColComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
