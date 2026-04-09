import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { QuantityService, QuantityResult } from '../../core/services/quantity.service';

type MeasurementType = 'LENGTH' | 'TEMPERATURE' | 'VOLUME' | 'WEIGHT';
type Operation = 'CONVERT' | 'ADD' | 'SUBTRACT' | 'DIVIDE' | 'COMPARE';

// These MUST match exactly what your backend enums define
const UNITS: Record<MeasurementType, string[]> = {
  LENGTH:      ['FEET', 'INCHES', 'YARDS', 'CENTIMETERS'],
  TEMPERATURE: ['CELSIUS', 'FAHRENHEIT'],
  VOLUME:      ['LITRE', 'MILLILITRE', 'GALLON'],
  WEIGHT:      ['KILOGRAM', 'GRAM', 'POUND']
};

// Operations not supported for temperature
const ARITHMETIC_OPS: Operation[] = ['ADD', 'SUBTRACT', 'DIVIDE'];

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {

  selectedType: MeasurementType = 'LENGTH';
  selectedOperation: Operation = 'CONVERT';

  fromValue: number = 1;
  fromUnit: string = 'FEET';
  toUnit: string = 'INCHES';

  result: QuantityResult | null = null;
  errorMessage = '';
  loading = false;
  isLoggedIn = false;

  operations: Operation[] = ['CONVERT', 'ADD', 'SUBTRACT', 'DIVIDE', 'COMPARE'];

  constructor(
    private authService: AuthService,
    private quantityService: QuantityService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.cdr.markForCheck();
  }

  get units(): string[] {
    return UNITS[this.selectedType];
  }

  isOperationDisabled(op: Operation): boolean {
    if (this.selectedType === 'TEMPERATURE') {
      return ARITHMETIC_OPS.includes(op);
    }
    return false;
  }

  selectType(type: MeasurementType) {
    this.selectedType = type;
    this.fromUnit = UNITS[type][0];
    this.toUnit = UNITS[type][1] || UNITS[type][0];
    this.result = null;
    this.errorMessage = '';

    // Auto-switch to CONVERT if current operation not supported for Temperature
    if (type === 'TEMPERATURE' && ARITHMETIC_OPS.includes(this.selectedOperation)) {
      this.selectedOperation = 'CONVERT';
    }

    this.cdr.markForCheck();
  }

  selectOperation(op: Operation) {
    if (this.isOperationDisabled(op)) return;
    this.selectedOperation = op;
    this.result = null;
    this.errorMessage = '';
    this.cdr.markForCheck();
  }

  calculate() {
    // Redirect to login if not authenticated
    if (!this.isLoggedIn) {
      this.router.navigate(['/auth']);
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.result = null;
    this.cdr.markForCheck();

    const input = {
      thisQuantityDTO: {
        value: this.fromValue,
        unit: this.fromUnit,
        measurementType: this.selectedType
      },
      thatQuantityDTO: {
        value: this.fromValue,
        unit: this.toUnit,
        measurementType: this.selectedType
      }
    };

    const ops: Record<Operation, () => any> = {
      CONVERT:  () => this.quantityService.convert(input),
      ADD:      () => this.quantityService.add(input),
      SUBTRACT: () => this.quantityService.subtract(input),
      DIVIDE:   () => this.quantityService.divide(input),
      COMPARE:  () => this.quantityService.compare(input)
    };

    ops[this.selectedOperation]().subscribe({
      next: (res: QuantityResult) => {
        this.result = res;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Something went wrong';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  goToHistory() {
    this.router.navigate(['/history']);
  }

  goToLogin() {
    this.router.navigate(['/auth']);
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.isLoggedIn = false;
        this.cdr.markForCheck();
        this.router.navigate(['/home']);
      },
      error: () => {
        this.isLoggedIn = false;
        this.cdr.markForCheck();
        this.router.navigate(['/home']);
      }
    });
  }

  formatUnit(unit: string): string {
    if (!unit) return '';
    return unit.charAt(0).toUpperCase() + unit.slice(1).toLowerCase().replace('_', ' ');
  }
}
