import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect } from 'vitest';
import { CatalogoPage } from './catalogo.page';
import { CabeceraComponent } from '../components/cabecera/cabecera.component';

describe('CatalogoPage', () => {
  let fixture: ComponentFixture<CatalogoPage>;
  let component: CatalogoPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CatalogoPage, CabeceraComponent],
      providers: [provideRouter([])],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});