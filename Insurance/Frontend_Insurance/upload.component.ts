import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClaimService } from '../../services/claim.service';
import { ClaimAnalysis, ProcessingStep } from '../../models/claim.models';

const DEMO_CLAIMS: Record<string, string> = {
  auto: `INSURANCE CLAIM DOCUMENT
=====================================
Claim Reference: CLM-2024-AUTO-4821
Date Filed: March 15, 2024
Claim Type: Automobile Accident
Policy Number: AUTO-8821-XK2094

POLICYHOLDER INFORMATION
Name: Robert Harrington
DOB: July 14, 1978
Policy Period: Jan 1, 2024 – Dec 31, 2024
Vehicle: 2021 Honda CR-V (VIN: 5J6RW2H83MA012345)
Coverage: Comprehensive & Collision ($500 deductible)

INCIDENT DETAILS
Date of Incident: March 10, 2024
Time: 2:30 PM
Location: Oak Street & 5th Avenue, Springfield
Police Report No.: SPD-2024-0310-882
Description: Vehicle struck from behind at red light by 2019 Toyota Camry. Airbags deployed. Claimant reports neck and lower back injury.

CLAIM AMOUNTS
Vehicle damage: $18,400 | Rental (14 days): $910 | Medical ER: $3,200 | PT (8 sessions): $2,400 | Lost wages (5 days): $1,500
TOTAL: $26,410

Supporting documents: Police report, 12 damage photos, ER discharge summary, repair estimate.`,

  home: `HOMEOWNER INSURANCE CLAIM
=====================================
Claim Reference: CLM-2024-HOME-3310
Filed: February 28, 2024
Incident Date: February 22, 2024
Policy: HOM-7742-KL9981 | Coverage: HO-3

INSURED: Patricia and David Chen | 1847 Maple Ridge Drive, Centerville, OH

INCIDENT: Burst frozen pipe — master bathroom, second floor. Temp dropped to -12°F.

DAMAGE ESTIMATE (Centerville Restoration, License #OH-RC-4421):
Flooring: $6,200 | Drywall/insulation: $4,800 | Ceiling (ground floor): $3,100 | Personal property: $2,800 | Temp housing: $1,200
TOTAL: $18,100

DISCREPANCY: Contractor invoice dated Feb 19, 2024 — 3 days BEFORE reported incident date Feb 22, 2024.
Missing: plumber report, independent adjuster assessment.`,

  fraud: `INSURANCE CLAIM — SUSPICIOUS
=====================================
Claim ID: CLM-2024-AUTO-4799
Previous Claim: CLM-2024-AUTO-4801 (same vehicle, 6 weeks prior)
Filed: January 20, 2024

POLICY HOLDER: "Alex Jordan" [Policy registered to: "Alexander M. Jordaan"]
Policy: AUTO-3391-ZZ [EXPIRED December 31, 2023]

INCIDENT: January 3, 2024. Location: unspecified highway. 15-day reporting delay (policy requires ≤72 hours).

CLAIM: $34,900 total loss. No police report. No witnesses. Medical: $12,000 (no records attached).
Repair estimate from "FastFix Auto" — unlicensed, no business registration.

RED FLAGS:
1. Policy expired before incident
2. No police report for total loss
3. Vehicle VIN in sale listing dated Jan 10, 2024
4. Claimant name mismatch
5. Duplicate claim — same vehicle 6 weeks prior
6. Unlicensed repair shop
7. Excessive reporting delay`
};

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="upload-container">

      <!-- Tab switcher -->
      <div class="tab-bar">
        <button class="tab" [class.active]="activeTab==='upload'" (click)="activeTab='upload'">Upload File</button>
        <button class="tab" [class.active]="activeTab==='paste'"  (click)="activeTab='paste'">Paste Text</button>
        <button class="tab" [class.active]="activeTab==='demo'"   (click)="activeTab='demo'">Demo Claims</button>
      </div>

      <!-- Upload tab -->
      <div *ngIf="activeTab==='upload'">
        <div class="dropzone"
             [class.dragover]="isDragging"
             [class.file-selected]="selectedFile"
             (click)="fileInput.click()"
             (dragover)="onDragOver($event)"
             (dragleave)="isDragging=false"
             (drop)="onDrop($event)">
          <input #fileInput type="file" accept=".pdf,.txt,.docx" hidden (change)="onFileSelected($event)" />
          <div class="dz-icon">{{ selectedFile ? '📄' : '📂' }}</div>
          <div class="dz-title">{{ selectedFile ? selectedFile.name : 'Drop claim document here' }}</div>
          <div class="dz-sub" *ngIf="!selectedFile">PDF, TXT, DOCX — up to 20 MB</div>
          <div class="dz-sub file-info" *ngIf="selectedFile">{{ (selectedFile.size / 1024).toFixed(1) }} KB · Click to change</div>
          <div class="format-pills" *ngIf="!selectedFile">
            <span class="pill">PDF</span><span class="pill">TXT</span><span class="pill">DOCX</span>
          </div>
        </div>
        <button class="btn-primary" *ngIf="selectedFile" (click)="submitFile()" [disabled]="processing">
          {{ processing ? 'Analyzing…' : '🔍 Analyze Claim' }}
        </button>
      </div>

      <!-- Paste tab -->
      <div *ngIf="activeTab==='paste'">
        <textarea class="paste-area" [(ngModel)]="pastedText"
          placeholder="Paste claim text, policy excerpt, or damage report here…"></textarea>
        <div class="btn-row">
          <button class="btn-primary" (click)="submitText()" [disabled]="!pastedText.trim() || processing">
            {{ processing ? 'Analyzing…' : '🔍 Analyze Claim' }}
          </button>
          <button class="btn-secondary" (click)="pastedText=''">Clear</button>
        </div>
      </div>

      <!-- Demo tab -->
      <div *ngIf="activeTab==='demo'" class="demo-grid">
        <div class="demo-card" (click)="loadDemo('auto')">
          <div class="demo-icon">🚗</div>
          <div class="demo-title">Auto Accident</div>
          <div class="demo-desc">Multi-vehicle collision with medical &amp; property damage</div>
        </div>
        <div class="demo-card" (click)="loadDemo('home')">
          <div class="demo-icon">🏠</div>
          <div class="demo-title">Home Damage</div>
          <div class="demo-desc">Burst pipe water damage with contractor discrepancy</div>
        </div>
        <div class="demo-card danger" (click)="loadDemo('fraud')">
          <div class="demo-icon">🚨</div>
          <div class="demo-title">Fraud Scenario</div>
          <div class="demo-desc">High-risk claim with 7 red flags — expired policy, VIN mismatch</div>
        </div>
      </div>

      <!-- Error -->
      <div class="error-banner" *ngIf="errorMsg">⚠️ {{ errorMsg }}</div>

      <!-- Processing steps -->
      <div class="processing-panel" *ngIf="processing">
        <div class="spinner"></div>
        <p class="proc-title">Analyzing claim document…</p>
        <div class="steps">
          <div class="step" *ngFor="let s of steps" [class.done]="s.state==='done'" [class.active]="s.state==='active'">
            <span class="step-icon">{{ s.state==='done' ? '✅' : s.state==='active' ? '⚙️' : '○' }}</span>
            {{ s.label }}
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .upload-container { max-width: 680px; }
    .tab-bar { display:flex; gap:4px; border-bottom:1px solid #e5e0d8; margin-bottom:20px; }
    .tab { padding:8px 16px; border:none; background:none; font-size:13px; font-weight:500; color:#8A847C; cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-1px; transition:color .15s; }
    .tab.active { color:#C4440A; border-bottom-color:#C4440A; }
    .dropzone { border:2px dashed #c5bfb5; border-radius:14px; padding:48px 24px; text-align:center; background:#FDFBF7; cursor:pointer; transition:all .2s; }
    .dropzone:hover, .dropzone.dragover { border-color:#C4440A; background:#FAECE7; }
    .dropzone.file-selected { border-color:#1D9E75; background:#E1F5EE; }
    .dz-icon { font-size:36px; margin-bottom:10px; }
    .dz-title { font-size:15px; font-weight:500; margin-bottom:4px; }
    .dz-sub { font-size:12px; color:#8A847C; }
    .dz-sub.file-info { color:#0F6E56; }
    .format-pills { display:flex; justify-content:center; gap:8px; margin-top:14px; }
    .pill { background:#EDE9DF; border-radius:20px; font-size:11px; padding:3px 10px; font-weight:500; }
    .paste-area { width:100%; min-height:220px; border:1px solid #c5bfb5; border-radius:10px; padding:14px; font-size:13px; font-family:inherit; resize:vertical; line-height:1.6; background:#FDFBF7; box-sizing:border-box; }
    .btn-primary { margin-top:14px; padding:10px 20px; background:#C4440A; color:white; border:none; border-radius:8px; font-size:13px; font-weight:500; cursor:pointer; transition:background .15s; }
    .btn-primary:hover:not(:disabled) { background:#A33808; }
    .btn-primary:disabled { opacity:.55; cursor:not-allowed; }
    .btn-secondary { margin-top:14px; margin-left:8px; padding:10px 16px; background:none; border:1px solid #c5bfb5; border-radius:8px; font-size:13px; cursor:pointer; }
    .btn-row { display:flex; align-items:center; }
    .demo-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; }
    .demo-card { background:#FDFBF7; border:1px solid #e5e0d8; border-radius:12px; padding:18px; cursor:pointer; transition:all .2s; }
    .demo-card:hover { border-color:#C4440A; background:#FAECE7; transform:translateY(-2px); }
    .demo-card.danger:hover { border-color:#E24B4A; background:#FCEBEB; }
    .demo-icon { font-size:28px; margin-bottom:8px; }
    .demo-title { font-weight:600; font-size:14px; margin-bottom:4px; }
    .demo-desc { font-size:12px; color:#8A847C; }
    .error-banner { margin-top:14px; padding:10px 14px; background:#FCEBEB; color:#791F1F; border-radius:8px; font-size:13px; }
    .processing-panel { margin-top:20px; background:#FDFBF7; border:1px solid #e5e0d8; border-radius:14px; padding:24px; text-align:center; }
    .spinner { width:36px; height:36px; border:3px solid #EDE9DF; border-top-color:#C4440A; border-radius:50%; animation:spin .8s linear infinite; margin:0 auto 12px; }
    @keyframes spin { to { transform:rotate(360deg); } }
    .proc-title { font-size:14px; font-weight:500; margin:0 0 16px; }
    .steps { text-align:left; }
    .step { display:flex; align-items:center; gap:8px; padding:7px 0; font-size:13px; color:#8A847C; border-bottom:1px solid #e5e0d8; }
    .step:last-child { border:none; }
    .step.done { color:#1D9E75; }
    .step.active { color:#1A1714; font-weight:500; }
    .step-icon { flex-shrink:0; font-size:14px; }
  `]
})
export class UploadComponent {
  @Output() analyzed = new EventEmitter<ClaimAnalysis>();

  activeTab: 'upload' | 'paste' | 'demo' = 'upload';
  selectedFile: File | null = null;
  pastedText = '';
  isDragging = false;
  processing = false;
  errorMsg = '';

  steps: ProcessingStep[] = [
    { label: 'Document ingested & text extracted', state: 'done' },
    { label: 'Identifying claim type and parties',  state: 'active' },
    { label: 'Extracting structured claim data',   state: 'pending' },
    { label: 'Running anomaly detection',          state: 'pending' },
    { label: 'Generating risk score & assessment', state: 'pending' },
  ];

  constructor(private claimService: ClaimService) {}

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragging = true; }
  onDrop(e: DragEvent) {
    e.preventDefault(); this.isDragging = false;
    const f = e.dataTransfer?.files[0];
    if (f) this.selectedFile = f;
  }
  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files?.length) this.selectedFile = input.files[0];
  }

  submitFile() {
    if (!this.selectedFile) return;
    this.startProcessing();
    this.claimService.uploadDocument(this.selectedFile).subscribe({
      next: r => this.onSuccess(r),
      error: err => this.onError(err)
    });
  }

  submitText() {
    if (!this.pastedText.trim()) return;
    this.startProcessing();
    this.claimService.analyzeText(this.pastedText).subscribe({
      next: r => this.onSuccess(r),
      error: err => this.onError(err)
    });
  }

  loadDemo(type: string) {
    const text = DEMO_CLAIMS[type];
    if (!text) return;
    this.activeTab = 'paste';
    this.pastedText = text;
    this.startProcessing();
    this.claimService.analyzeText(text).subscribe({
      next: r => this.onSuccess(r),
      error: err => this.onError(err)
    });
  }

  private startProcessing() {
    this.processing = true;
    this.errorMsg = '';
    this.resetSteps();
    this.animateSteps();
  }

  private animateSteps() {
    const delays = [0, 900, 1800, 2700, 3600];
    delays.forEach((d, i) => {
      setTimeout(() => {
        if (i > 0) this.steps[i - 1].state = 'done';
        if (i < this.steps.length) this.steps[i].state = 'active';
      }, d);
    });
  }

  private resetSteps() {
    this.steps = [
      { label: 'Document ingested & text extracted', state: 'done' },
      { label: 'Identifying claim type and parties',  state: 'active' },
      { label: 'Extracting structured claim data',   state: 'pending' },
      { label: 'Running anomaly detection',          state: 'pending' },
      { label: 'Generating risk score & assessment', state: 'pending' },
    ];
  }

  private onSuccess(result: ClaimAnalysis) {
    this.steps.forEach(s => s.state = 'done');
    setTimeout(() => {
      this.processing = false;
      this.analyzed.emit(result);
    }, 400);
  }

  private onError(err: any) {
    this.processing = false;
    this.errorMsg = err?.error?.error || 'Analysis failed. Please check the backend is running on port 8080.';
  }
}
