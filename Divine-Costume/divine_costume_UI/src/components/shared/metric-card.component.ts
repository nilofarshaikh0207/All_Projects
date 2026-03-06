import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type MetricCardVariant = 'primary' | 'success' | 'warning' | 'info' | 'danger';

@Component({
    selector: 'app-metric-card',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="metric-card" [ngClass]="'metric-' + variant">
      <div class="metric-icon">
        <i [class]="iconClass"></i>
      </div>
      <div class="metric-content">
        <h3>{{ value }}</h3>
        <p>{{ label }}</p>
        <span *ngIf="percentage !== undefined" class="metric-percentage" [ngClass]="percentageClass">
          {{ percentage }}%
        </span>
      </div>
    </div>
  `,
    styles: [`
    .metric-card {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border-left: 4px solid;
      height: 100%;
    }

    .metric-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .metric-primary {
      border-left-color: #7A1F2A;
    }

    .metric-success {
      border-left-color: #28a745;
    }

    .metric-warning {
      border-left-color: #ffc107;
    }

    .metric-info {
      border-left-color: #17a2b8;
    }

    .metric-danger {
      border-left-color: #dc3545;
    }

    .metric-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      flex-shrink: 0;
    }

    .metric-primary .metric-icon {
      background: rgba(122, 31, 42, 0.1);
      color: #7A1F2A;
    }

    .metric-success .metric-icon {
      background: rgba(40, 167, 69, 0.1);
      color: #28a745;
    }

    .metric-warning .metric-icon {
      background: rgba(255, 193, 7, 0.1);
      color: #ffc107;
    }

    .metric-info .metric-icon {
      background: rgba(23, 162, 184, 0.1);
      color: #17a2b8;
    }

    .metric-danger .metric-icon {
      background: rgba(220, 53, 69, 0.1);
      color: #dc3545;
    }

    .metric-content {
      flex: 1;
      position: relative;
    }

    .metric-content h3 {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
      color: #333;
      line-height: 1;
    }

    .metric-content p {
      margin: 0.5rem 0 0 0;
      color: #6c757d;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .metric-percentage {
      position: absolute;
      top: 0;
      right: 0;
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
    }

    .metric-percentage.positive {
      background: #d4edda;
      color: #155724;
    }

    .metric-percentage.negative {
      background: #f8d7da;
      color: #721c24;
    }

    .metric-percentage.neutral {
      background: #e2e3e5;
      color: #383d41;
    }
  `]
})
export class MetricCardComponent {
    @Input() value: string | number = '';
    @Input() label: string = '';
    @Input() iconClass: string = 'bi bi-graph-up';
    @Input() variant: MetricCardVariant = 'primary';
    @Input() percentage?: number;
    @Input() percentageClass: 'positive' | 'negative' | 'neutral' = 'neutral';
}
