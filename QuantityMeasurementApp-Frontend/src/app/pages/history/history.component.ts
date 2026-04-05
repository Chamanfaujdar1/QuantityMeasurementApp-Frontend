import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuantityService, QuantityResult } from '../../core/services/quantity.service';

@Component({
  selector: 'app-history',
  imports: [CommonModule, FormsModule],
  templateUrl: './history.component.html',
  styleUrl: './history.component.css'
})
export class HistoryComponent implements OnInit {

  selectedOperation = 'CONVERT';
  operations = ['CONVERT', 'ADD', 'SUBTRACT', 'DIVIDE', 'COMPARE'];

  history: QuantityResult[] = [];
  totalPages = 0;
  currentPage = 0;
  pageSize = 10;
  loading = false;
  errorMessage = '';

  constructor(
    private quantityService: QuantityService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.quantityService.getHistory(this.selectedOperation, this.currentPage, this.pageSize)
      .subscribe({
        next: (res) => {
          this.history = res.content;
          this.totalPages = res.totalPages;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to load history';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  selectOperation(op: string) {
    this.selectedOperation = op;
    this.currentPage = 0;
    this.cdr.markForCheck();
    this.loadHistory();
  }

  prevPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.cdr.markForCheck();
      this.loadHistory();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.cdr.markForCheck();
      this.loadHistory();
    }
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  formatUnit(unit: string): string {
    if (!unit) return '';
    return unit.charAt(0).toUpperCase() + unit.slice(1).toLowerCase().replace('_', ' ');
  }
}
