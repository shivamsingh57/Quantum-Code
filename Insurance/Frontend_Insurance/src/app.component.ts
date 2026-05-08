import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { UploadComponent } from './components/upload/upload.component';
import { ResultsComponent } from './components/results/results.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ClaimAnalysis } from './models/claim.models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, UploadComponent, ResultsComponent, DashboardComponent],
  template: `
    <div class="app">
      <header class="app-header">
        <div class="header-content">
          <h1>💼 ClaimIQ</h1>
          <p>Insurance Claim Document Summarization & Validation</p>
        </div>
        <nav class="app-nav">
          <button [class.active]="currentView === 'process'" (click)="currentView = 'process'">
            📤 Process Claims
          </button>
          <button [class.active]="currentView === 'dashboard'" (click)="currentView = 'dashboard'">
            📊 Dashboard
          </button>
          <a href="https://github.com" target="_blank" class="nav-link">📖 Docs</a>
        </nav>
      </header>

      <main class="app-main">
        <!-- Processor View -->
        <div *ngIf="currentView === 'process'" class="view-container">
          <div class="view-header">
            <h2>{{ currentAnalysis ? 'Analysis Result' : 'Upload Claim Document' }}</h2>
            <p>{{ currentAnalysis ? 'Review the AI-generated summary and validation report' : 'Paste text or upload PDF/TXT claim documents for instant AI analysis' }}</p>
          </div>

          <div class="view-content">
            <app-results
              *ngIf="currentAnalysis"
              [analysis]="currentAnalysis"
              (newClaim)="resetAnalysis()">
            </app-results>

            <app-upload
              *ngIf="!currentAnalysis"
              (analyzed)="onAnalyzed($event)">
            </app-upload>
          </div>
        </div>

        <!-- Dashboard View -->
        <div *ngIf="currentView === 'dashboard'" class="view-container">
          <app-dashboard></app-dashboard>
        </div>
      </main>

      <footer class="app-footer">
        <p>ClaimIQ © 2024 | Powered by Anthropic Claude AI | Enterprise Insurance Solutions</p>
        <p class="footer-sub">Version 1.0 • Status: {{ apiHealthy ? '✅ Operational' : '⚠️ Backend Unavailable' }}</p>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; background: #f5f2ed; min-height: 100vh; }
    .app { display: flex; flex-direction: column; min-height: 100vh; }

    .app-header {
      background: linear-gradient(135deg, #1A1714 0%, #3D2817 100%);
      color: white;
      padding: 24px 32px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 24px;
    }

    .header-content h1 {
      font-size: 28px;
      font-weight: 700;
      margin: 0;
    }

    .header-content p {
      font-size: 12px;
      opacity: 0.85;
      margin: 4px 0 0;
    }

    .app-nav {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .app-nav button, .nav-link {
      padding: 8px 16px;
      border-radius: 6px;
      border: none;
      background: rgba(255, 255, 255, 0.1);
      color: white;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .app-nav button:hover, .nav-link:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .app-nav button.active {
      background: #C4440A;
    }

    .app-main {
      flex: 1;
      padding: 32px;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }

    .view-container {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .view-header {
      margin-bottom: 24px;
    }

    .view-header h2 {
      font-size: 24px;
      font-weight: 600;
      color: #1A1714;
      margin: 0 0 8px;
    }

    .view-header p {
      font-size: 14px;
      color: #8A847C;
      margin: 0;
    }

    .view-content {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .app-footer {
      background: #2c2824;
      color: #ccc;
      text-align: center;
      padding: 20px 24px;
      border-top: 1px solid #3d3935;
      font-size: 12px;
      margin-top: auto;
    }

    .app-footer p {
      margin: 4px 0;
    }

    .footer-sub {
      opacity: 0.7;
      font-size: 11px;
    }

    @media (max-width: 768px) {
      .app-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .app-nav {
        width: 100%;
        flex-wrap: wrap;
      }

      .app-main {
        padding: 16px;
      }

      .view-content {
        padding: 16px;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  currentView: 'process' | 'dashboard' = 'process';
  currentAnalysis: ClaimAnalysis | null = null;
  apiHealthy = true;

  ngOnInit() {
    this.checkApiHealth();
  }

  onAnalyzed(analysis: ClaimAnalysis) {
    this.currentAnalysis = analysis;
  }

  resetAnalysis() {
    this.currentAnalysis = null;
  }

  private checkApiHealth() {
    // In a real app, you'd call the health endpoint
    setTimeout(() => {
      this.apiHealthy = true;
    }, 500);
  }
}
