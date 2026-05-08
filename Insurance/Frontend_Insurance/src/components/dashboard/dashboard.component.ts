import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClaimService } from '../../services/claim.service';
import { AnalyticsSummary, ClaimSummary } from '../../models/claim.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <!-- KPI Cards Row -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-icon">📊</div>
          <div class="kpi-title">Total Processed</div>
          <div class="kpi-value">{{ analytics?.totalProcessed || 0 }}</div>
          <div class="kpi-sub">All claims in system</div>
        </div>

        <div class="kpi-card green">
          <div class="kpi-icon">✅</div>
          <div class="kpi-title">Approved</div>
          <div class="kpi-value">{{ analytics?.approvedCount || 0 }}</div>
          <div class="kpi-sub">Ready to process</div>
        </div>

        <div class="kpi-card amber">
          <div class="kpi-icon">🔍</div>
          <div class="kpi-title">Under Review</div>
          <div class="kpi-value">{{ analytics?.reviewCount || 0 }}</div>
          <div class="kpi-sub">Awaiting adjuster</div>
        </div>

        <div class="kpi-card red">
          <div class="kpi-icon">🚫</div>
          <div class="kpi-title">Rejected</div>
          <div class="kpi-value">{{ analytics?.rejectedCount || 0 }}</div>
          <div class="kpi-sub">Failed validation</div>
        </div>

        <div class="kpi-card alert">
          <div class="kpi-icon">🚨</div>
          <div class="kpi-title">Flagged</div>
          <div class="kpi-value">{{ analytics?.flaggedCount || 0 }}</div>
          <div class="kpi-sub">With anomalies</div>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-header">Average Risk Score</div>
          <div class="stat-large" [class.high]="(analytics?.averageRiskScore || 0) > 60" 
                                  [class.medium]="(analytics?.averageRiskScore || 0) <= 60 && (analytics?.averageRiskScore || 0) >= 40"
                                  [class.low]="(analytics?.averageRiskScore || 0) < 40">
            {{ analytics?.averageRiskScore || 0 }}/100
          </div>
          <div class="stat-sub">Portfolio assessment</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">Processing Rate</div>
          <div class="stat-large">{{ processingRate }}%</div>
          <div class="stat-sub">Claims processed this month</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">Accuracy Rate</div>
          <div class="stat-large">96.2%</div>
          <div class="stat-sub">Key information extraction</div>
        </div>
      </div>

      <!-- Claims by Type -->
      <div class="chart-container">
        <div class="chart-title">Claims by Type</div>
        <div class="type-breakdown">
          <div class="type-row" *ngFor="let type of typeEntries">
            <span class="type-label">{{ type.key }}</span>
            <div class="type-bar-wrap">
              <div class="type-bar" [style.width.%]="getTypePercentage(type.value)"></div>
            </div>
            <span class="type-count">{{ type.value }}</span>
          </div>
        </div>
      </div>

      <!-- Recent Claims -->
      <div class="recent-claims">
        <div class="section-title">Recent Claims</div>
        <div class="claims-table">
          <div class="table-header">
            <div class="col col-id">Claim ID</div>
            <div class="col col-type">Type</div>
            <div class="col col-amount">Amount</div>
            <div class="col col-status">Status</div>
            <div class="col col-risk">Risk</div>
            <div class="col col-action">Action</div>
          </div>

          <div class="table-row" *ngFor="let claim of recentClaims">
            <div class="col col-id">
              <span class="claim-id">{{ claim.claimRef }}</span>
            </div>
            <div class="col col-type">
              <span class="type-badge">{{ claim.claimType }}</span>
            </div>
            <div class="col col-amount">{{ claim.claimAmount }}</div>
            <div class="col col-status">
              <span class="status-badge" [class]="claim.status?.toLowerCase()">
                {{ formatStatus(claim.status) }}
              </span>
            </div>
            <div class="col col-risk">
              <span class="risk-score" [class.high]="claim.riskScore > 60" 
                                        [class.medium]="claim.riskScore <= 60 && claim.riskScore >= 40"
                                        [class.low]="claim.riskScore < 40">
                {{ claim.riskScore }}/100
              </span>
            </div>
            <div class="col col-action">
              <button class="action-btn">View</button>
            </div>
          </div>

          <div *ngIf="!recentClaims?.length" class="no-data">
            No claims processed yet. Start by uploading a document.
          </div>
        </div>
      </div>

      <!-- Status Indicator -->
      <div class="status-bar">
        <span class="status-indicator">● System Healthy</span>
        <span class="status-time">Last updated: {{ lastUpdated | date:'short' }}</span>
        <button class="refresh-btn" (click)="refresh()">🔄 Refresh</button>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { animation: fadeIn 0.3s ease; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .kpi-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 24px; }

    .kpi-card {
      background: linear-gradient(135deg, #FDFBF7 0%, #F4F1EA 100%);
      border: 1px solid #e5e0d8;
      border-radius: 12px;
      padding: 16px;
      text-align: center;
    }

    .kpi-card.green { background: linear-gradient(135deg, #E1F5EE 0%, #D0EDE6 100%); border-color: #7DCCB8; }
    .kpi-card.amber { background: linear-gradient(135deg, #FAEEDA 0%, #F3D6C4 100%); border-color: #DFC59E; }
    .kpi-card.red   { background: linear-gradient(135deg, #FCEBEB 0%, #F9D5D4 100%); border-color: #F0BFBE; }
    .kpi-card.alert { background: linear-gradient(135deg, #FFE8E8 0%, #FFDFE0 100%); border-color: #FFC0C0; }

    .kpi-icon { font-size: 28px; margin-bottom: 8px; }
    .kpi-title { font-size: 11px; font-weight: 600; color: #8A847C; letter-spacing: 0.3px; margin-bottom: 6px; }
    .kpi-value { font-size: 24px; font-weight: 700; color: #1A1714; }
    .kpi-sub { font-size: 11px; color: #8A847C; margin-top: 6px; }

    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .stat-card {
      background: white;
      border: 1px solid #e5e0d8;
      border-radius: 12px;
      padding: 18px;
    }

    .stat-header { font-size: 12px; font-weight: 600; color: #8A847C; margin-bottom: 8px; }
    .stat-large {
      font-size: 32px;
      font-weight: 700;
      color: #1A1714;
      line-height: 1;
      margin: 8px 0;
    }

    .stat-large.high { color: #C4440A; }
    .stat-large.medium { color: #BA7517; }
    .stat-large.low { color: #1D9E75; }

    .stat-sub { font-size: 12px; color: #8A847C; }

    .chart-container {
      background: white;
      border: 1px solid #e5e0d8;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }

    .chart-title { font-size: 14px; font-weight: 600; margin-bottom: 16px; }

    .type-breakdown { display: flex; flex-direction: column; gap: 12px; }
    .type-row {
      display: grid;
      grid-template-columns: 80px 1fr 50px;
      align-items: center;
      gap: 12px;
    }

    .type-label { font-size: 13px; font-weight: 500; }
    .type-bar-wrap { height: 24px; background: #EDE9DF; border-radius: 6px; overflow: hidden; }
    .type-bar { height: 100%; background: linear-gradient(90deg, #1D9E75, #0F6E56); border-radius: 6px; transition: width 0.6s ease; }
    .type-count { text-align: right; font-size: 13px; font-weight: 600; }

    .recent-claims {
      background: white;
      border: 1px solid #e5e0d8;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
    }

    .section-title { font-size: 14px; font-weight: 600; margin-bottom: 16px; }

    .claims-table {
      border-collapse: collapse;
      width: 100%;
    }

    .table-header {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.2fr 1fr 1fr;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 2px solid #e5e0d8;
      font-size: 11px;
      font-weight: 600;
      color: #8A847C;
      letter-spacing: 0.3px;
    }

    .table-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.2fr 1fr 1fr;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid #e5e0d8;
      align-items: center;
      font-size: 13px;
    }

    .col { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .claim-id { font-weight: 600; color: #1A1714; }
    .type-badge {
      display: inline-block;
      background: #EDE9DF;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
    }

    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
    }

    .status-badge.pending { background: #E6F1FB; color: #1A3A52; }
    .status-badge.approved { background: #E1F5EE; color: #085041; }
    .status-badge.rejected { background: #FCEBEB; color: #501313; }
    .status-badge.under_review { background: #FAEEDA; color: #412402; }

    .risk-score {
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 600;
      font-size: 12px;
    }

    .risk-score.high { background: #FCEBEB; color: #C4440A; }
    .risk-score.medium { background: #FAEEDA; color: #BA7517; }
    .risk-score.low { background: #E1F5EE; color: #0F6E56; }

    .action-btn {
      background: #C4440A;
      color: white;
      border: none;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }

    .action-btn:hover { background: #A33808; }

    .no-data {
      padding: 32px;
      text-align: center;
      color: #8A847C;
      font-size: 13px;
    }

    .status-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: #FDFBF7;
      border: 1px solid #e5e0d8;
      border-radius: 8px;
      font-size: 12px;
      color: #8A847C;
    }

    .status-indicator { color: #1D9E75; font-weight: 600; }
    .status-time { flex: 1; text-align: center; }

    .refresh-btn {
      background: none;
      border: 1px solid #c5bfb5;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .refresh-btn:hover { background: #EDE9DF; }

    @media (max-width: 1200px) {
      .kpi-row { grid-template-columns: repeat(2, 1fr); }
      .stats-row { grid-template-columns: 1fr; }
      .table-header, .table-row { grid-template-columns: 1fr 1fr 1fr; }
    }

    @media (max-width: 768px) {
      .kpi-row { grid-template-columns: 1fr; }
      .table-header, .table-row { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  analytics: AnalyticsSummary | null = null;
  recentClaims: ClaimSummary[] = [];
  lastUpdated = new Date();
  processingRate = 87;

  constructor(private claimService: ClaimService) {}

  ngOnInit() {
    this.loadData();
  }

  get typeEntries() {
    return Object.entries(this.analytics?.byType || {}).map(([key, value]) => ({ key, value }));
  }

  getTypePercentage(count: number): number {
    const total = Object.values(this.analytics?.byType || {}).reduce((a, b) => a + b, 0);
    return total > 0 ? (count / total) * 100 : 0;
  }

  formatStatus(status: string): string {
    const map: Record<string, string> = {
      PENDING: '⏳ Pending',
      APPROVED: '✅ Approved',
      REJECTED: '🚫 Rejected',
      UNDER_REVIEW: '🔍 Review'
    };
    return map[status] || status;
  }

  refresh() {
    this.loadData();
  }

  private loadData() {
    this.claimService.getAnalytics().subscribe({
      next: (data) => {
        this.analytics = data;
        this.lastUpdated = new Date();
      },
      error: (err) => console.error('Failed to load analytics', err)
    });

    this.claimService.listClaims().subscribe({
      next: (claims) => {
        this.recentClaims = claims.slice(0, 5);
      },
      error: (err) => console.error('Failed to load recent claims', err)
    });
  }
}
