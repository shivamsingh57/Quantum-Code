import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClaimAnalysis } from '../../models/claim.models';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="results-container" *ngIf="analysis">

      <!-- Header bar -->
      <div class="result-header">
        <div>
          <div class="result-title">Analysis Complete</div>
          <div class="result-meta">{{ analysis.claimId }} · {{ analysis.claimType }} · Processed now</div>
        </div>
        <div class="header-actions">
          <button class="btn-ghost" (click)="newClaim.emit()">← New Claim</button>
          <span class="rec-badge" [ngClass]="recClass">{{ recLabel }}</span>
        </div>
      </div>

      <!-- Metric cards -->
      <div class="metrics-row">
        <div class="metric-card">
          <div class="m-label">Claim Amount</div>
          <div class="m-value">{{ analysis.claimAmount }}</div>
          <div class="m-sub">{{ analysis.claimType }}</div>
        </div>
        <div class="metric-card">
          <div class="m-label">Risk Score</div>
          <div class="m-value" [ngClass]="riskClass">{{ analysis.riskScore }}/100</div>
          <div class="m-sub">{{ riskLabel }}</div>
        </div>
        <div class="metric-card">
          <div class="m-label">Anomalies Found</div>
          <div class="m-value" [class.red]="criticalCount > 0" [class.amber]="criticalCount === 0 && analysis.anomalies?.length > 0">
            {{ analysis.anomalies?.length ?? 0 }}
          </div>
          <div class="m-sub">{{ criticalCount }} critical</div>
        </div>
        <div class="metric-card">
          <div class="m-label">Fraud Risk</div>
          <div class="m-value" [class.red]="analysis.fraudRisk > 60" [class.amber]="analysis.fraudRisk > 30 && analysis.fraudRisk <= 60" [class.green]="analysis.fraudRisk <= 30">
            {{ analysis.fraudRisk }}%
          </div>
          <div class="m-sub">{{ analysis.fraudRisk > 60 ? 'High' : analysis.fraudRisk > 30 ? 'Medium' : 'Low' }}</div>
        </div>
      </div>

      <div class="two-col">
        <!-- Left column -->
        <div class="left-col">

          <!-- Summary card -->
          <div class="card">
            <div class="card-title">📋 Executive Summary</div>
            <p class="summary-text">{{ analysis.executiveSummary }}</p>

            <div class="section-label" style="margin-top:16px;">Extracted Fields</div>
            <div class="field-grid">
              <div class="field-item" *ngFor="let f of fieldEntries">
                <div class="f-key">{{ f.key }}</div>
                <div class="f-val" [class.missing]="isMissing(f.value)">{{ f.value || 'Not found' }}</div>
              </div>
            </div>
          </div>

          <!-- Score card -->
          <div class="card score-card">
            <div class="card-title">🎯 Risk Breakdown</div>
            <div class="score-row" *ngFor="let b of scoreBars">
              <span class="score-name">{{ b.label }}</span>
              <div class="bar-wrap"><div class="bar" [style.width.%]="b.value" [style.background]="b.color"></div></div>
              <span class="score-pct">{{ b.value }}%</span>
            </div>
          </div>
        </div>

        <!-- Right column -->
        <div class="right-col">

          <!-- Validation report -->
          <div class="card">
            <div class="card-title-row">
              <span class="card-title">⚠️ Validation Report</span>
              <span class="badge-critical" *ngIf="criticalCount > 0">{{ criticalCount }} Critical</span>
              <span class="badge-ok" *ngIf="criticalCount === 0">All Clear</span>
            </div>
            <div class="anomaly-list">
              <div *ngIf="!analysis.anomalies?.length" class="anomaly-item info">
                <span class="a-icon">✅</span>
                <div><div class="a-title">No anomalies detected</div><div class="a-desc">Document passes all validation checks.</div></div>
              </div>
              <div class="anomaly-item" *ngFor="let a of analysis.anomalies"
                   [class.critical]="a.severity==='critical'"
                   [class.warning]="a.severity==='warning'"
                   [class.info]="a.severity==='info'">
                <span class="a-icon">{{ iconFor(a.severity) }}</span>
                <div>
                  <div class="a-title">{{ a.title }}</div>
                  <div class="a-desc">{{ a.description }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Adjuster notes -->
          <div class="card">
            <div class="card-title">💡 Adjuster Recommendations</div>
            <p class="summary-text">{{ analysis.adjusterNotes }}</p>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .results-container { animation: fadeIn .4s ease; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }

    .result-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:20px; flex-wrap:wrap; gap:12px; }
    .result-title { font-size:20px; font-weight:600; color:#1A1714; }
    .result-meta { font-size:12px; color:#8A847C; margin-top:2px; }
    .header-actions { display:flex; align-items:center; gap:10px; }
    .btn-ghost { border:1px solid #c5bfb5; background:none; padding:8px 14px; border-radius:8px; font-size:13px; cursor:pointer; }
    .btn-ghost:hover { background:#EDE9DF; }

    .rec-badge { padding:7px 14px; border-radius:8px; font-size:13px; font-weight:600; }
    .rec-badge.approve { background:#E1F5EE; color:#085041; }
    .rec-badge.review  { background:#FAEEDA; color:#412402; }
    .rec-badge.reject  { background:#FCEBEB; color:#501313; }

    .metrics-row { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
    .metric-card { background:#FDFBF7; border:1px solid #e5e0d8; border-radius:10px; padding:14px 16px; }
    .m-label { font-size:11px; color:#8A847C; font-weight:500; letter-spacing:.3px; margin-bottom:6px; }
    .m-value { font-size:22px; font-weight:600; color:#1A1714; line-height:1; }
    .m-value.green { color:#1D9E75; }
    .m-value.amber { color:#BA7517; }
    .m-value.red   { color:#C4440A; }
    .m-sub { font-size:11px; color:#8A847C; margin-top:4px; }

    .two-col { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
    .card { background:#FDFBF7; border:1px solid #e5e0d8; border-radius:12px; padding:18px; margin-bottom:14px; }
    .card:last-child { margin-bottom:0; }
    .card-title { font-size:13px; font-weight:600; margin-bottom:14px; }
    .card-title-row { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
    .summary-text { font-size:13px; color:#4A4540; line-height:1.7; }
    .section-label { font-size:10px; font-weight:600; letter-spacing:.8px; text-transform:uppercase; color:#8A847C; margin-bottom:8px; }
    .field-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
    .field-item { background:#F4F1EA; border-radius:8px; padding:8px 10px; }
    .f-key { font-size:10px; color:#8A847C; font-weight:500; margin-bottom:2px; }
    .f-val { font-size:12px; font-weight:500; color:#1A1714; }
    .f-val.missing { color:#C4440A; font-style:italic; font-weight:400; }

    .score-card .score-row { display:flex; align-items:center; gap:10px; padding:7px 0; border-bottom:1px solid #e5e0d8; font-size:12px; }
    .score-card .score-row:last-child { border:none; }
    .score-name { width:100px; color:#4A4540; flex-shrink:0; }
    .bar-wrap { flex:1; height:6px; background:#EDE9DF; border-radius:4px; overflow:hidden; }
    .bar { height:100%; border-radius:4px; transition:width .8s ease; }
    .score-pct { width:36px; text-align:right; font-weight:600; color:#1A1714; }

    .anomaly-list { display:flex; flex-direction:column; gap:8px; }
    .anomaly-item { display:flex; gap:10px; padding:10px 12px; border-radius:8px; font-size:13px; align-items:flex-start; }
    .anomaly-item.critical { background:#FCEBEB; border-left:3px solid #E24B4A; }
    .anomaly-item.warning  { background:#FAEEDA; border-left:3px solid #BA7517; }
    .anomaly-item.info     { background:#E6F1FB; border-left:3px solid #378ADD; }
    .a-icon { font-size:15px; flex-shrink:0; margin-top:1px; }
    .a-title { font-weight:600; margin-bottom:2px; }
    .a-desc { font-size:12px; opacity:.85; }

    .badge-critical { background:#FCEBEB; color:#791F1F; font-size:11px; font-weight:600; padding:3px 8px; border-radius:20px; }
    .badge-ok { background:#E1F5EE; color:#085041; font-size:11px; font-weight:600; padding:3px 8px; border-radius:20px; }

    .green { color:#1D9E75; }
    .amber { color:#BA7517; }
    .red   { color:#C4440A; }

    @media (max-width: 700px) {
      .two-col, .metrics-row { grid-template-columns: 1fr; }
    }
  `]
})
export class ResultsComponent {
  @Input() analysis!: ClaimAnalysis;
  @Output() newClaim = new EventEmitter<void>();

  get recClass() {
    return (this.analysis?.recommendation || '').toLowerCase();
  }
  get recLabel() {
    const map: Record<string, string> = {
      APPROVE: '✅ Recommend: Approve',
      REVIEW:  '🔍 Recommend: Manual Review',
      REJECT:  '🚫 Recommend: Reject'
    };
    return map[this.analysis?.recommendation] ?? 'Under Review';
  }
  get riskClass() {
    const s = this.analysis?.riskScore ?? 0;
    return s >= 70 ? 'green' : s >= 50 ? 'amber' : 'red';
  }
  get riskLabel() {
    const s = this.analysis?.riskScore ?? 0;
    return s >= 70 ? 'Low risk' : s >= 50 ? 'Moderate risk' : 'High risk';
  }
  get criticalCount() {
    return (this.analysis?.anomalies || []).filter(a => a.severity === 'critical').length;
  }
  get fieldEntries() {
    return Object.entries(this.analysis?.fields || {}).map(([key, value]) => ({ key, value }));
  }
  get scoreBars() {
    return [
      { label: 'Completeness', value: this.analysis?.completeness ?? 0, color: '#1D9E75' },
      { label: 'Consistency',  value: this.analysis?.consistency  ?? 0, color: '#1D9E75' },
      { label: 'Timeliness',   value: this.analysis?.timeliness   ?? 0, color: '#BA7517' },
      { label: 'Fraud Risk',   value: this.analysis?.fraudRisk    ?? 0, color: '#E24B4A' },
    ];
  }
  iconFor(s: string) {
    return s === 'critical' ? '🚨' : s === 'warning' ? '⚠️' : 'ℹ️';
  }
  isMissing(v: string) {
    return !v || v === 'Not found' || v.toLowerCase().includes('missing') || v.toLowerCase().includes('expired');
  }
}
