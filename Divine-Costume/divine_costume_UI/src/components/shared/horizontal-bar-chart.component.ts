import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarChartData {
    label: string;
    value: number;
    color?: string;
}

@Component({
    selector: 'app-horizontal-bar-chart',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="bar-chart-container">
      <h5 class="chart-title">{{ title }}</h5>
      <div class="chart-bars">
        <div *ngFor="let item of chartData; let i = index" class="bar-item">
          <div class="bar-label">
            <span class="label-text">{{ item.label }}</span>
            <span class="label-value">{{ item.value }}</span>
          </div>
          <div class="bar-track">
            <div 
              class="bar-fill" 
              [style.width.%]="getPercentage(item.value)"
              [style.background]="item.color || getDefaultColor(i)">
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .bar-chart-container {
      background: #fff;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      border: 1px solid #e9ecef;
    }

    .chart-title {
      margin: 0 0 1.5rem 0;
      font-size: 1rem;
      font-weight: 700;
      color: #2d3748;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e9ecef;
    }

    .chart-bars {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .bar-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .bar-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .label-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: #4a5568;
    }

    .label-value {
      font-size: 0.875rem;
      font-weight: 700;
      color: #7A1F2A;
      background: rgba(122, 31, 42, 0.1);
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
    }

    .bar-track {
      height: 12px;
      background: #e2e8f0;
      border-radius: 6px;
      overflow: hidden;
      position: relative;
    }

    .bar-fill {
      height: 100%;
      border-radius: 6px;
      transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .bar-fill::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      animation: shimmer 2s infinite;
    }

    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  `]
})
export class HorizontalBarChartComponent {
    @Input() title: string = '';
    @Input() chartData: BarChartData[] = [];
    @Input() maxValue?: number;

    private defaultColors = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ];

    getPercentage(value: number): number {
        const max = this.maxValue || Math.max(...this.chartData.map(d => d.value));
        return max > 0 ? (value / max) * 100 : 0;
    }

    getDefaultColor(index: number): string {
        return this.defaultColors[index % this.defaultColors.length];
    }
}
