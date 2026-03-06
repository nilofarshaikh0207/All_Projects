import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-key-exchange',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="coming-soon-wrapper">
      <div class="coming-soon-card">
        <div class="icon-ring">
          <i class="bi bi-key-fill"></i>
        </div>
        <h1 class="coming-soon-title">Key Exchange ZMK/ZPK</h1>
        <p class="coming-soon-subtitle">This feature is under development.</p>
        <div class="badge-row">
          <span class="badge-item">
            <i class="bi bi-tools me-1"></i> Coming Soon
          </span>
        </div>
        <p class="coming-soon-desc">
          The Key Exchange module will allow you to manage and derive Zone Master Keys (ZMK) and Zone PIN Keys (ZPK)
          used in secure PIN block operations. Stay tuned for updates.
        </p>
        <div class="divider"></div>
        <div class="info-chips">
          <div class="chip"><i class="bi bi-shield-lock-fill"></i> ZMK</div>
          <div class="chip"><i class="bi bi-key"></i> ZPK</div>
          <div class="chip"><i class="bi bi-cpu"></i> HSM Integration</div>
          <div class="chip"><i class="bi bi-arrow-left-right"></i> Key Derivation</div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .coming-soon-wrapper {
      min-height: 100vh;
      background: #f0f4f8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      padding: 2rem;
    }
    .coming-soon-card {
      background: #fff;
      border-radius: 24px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.10);
      border: 1px solid #e2e8f0;
      padding: 3.5rem 3rem;
      max-width: 540px;
      width: 100%;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.2rem;
    }
    .icon-ring {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.8rem;
      color: white;
      box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
      margin-bottom: 0.5rem;
    }
    .coming-soon-title {
      font-size: 1.8rem;
      font-weight: 800;
      color: #1a202c;
      margin: 0;
    }
    .coming-soon-subtitle {
      font-size: 1rem;
      color: #718096;
      margin: 0;
    }
    .badge-row {
      display: flex;
      gap: 0.75rem;
      justify-content: center;
    }
    .badge-item {
      background: linear-gradient(135deg, #667eea22, #764ba222);
      color: #553c9a;
      border: 1px solid #b794f4;
      border-radius: 50px;
      padding: 0.3rem 1rem;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .coming-soon-desc {
      color: #4a5568;
      font-size: 0.92rem;
      line-height: 1.7;
      margin: 0;
    }
    .divider {
      width: 60px;
      height: 3px;
      border-radius: 2px;
      background: linear-gradient(90deg, #667eea, #764ba2);
      margin: 0.2rem 0;
    }
    .info-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      justify-content: center;
    }
    .chip {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 0.4rem 0.85rem;
      font-size: 0.82rem;
      color: #4a5568;
      font-weight: 600;
    }
    .chip i { color: #667eea; }
  `]
})
export class KeyExchangeComponent { }
