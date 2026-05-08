export interface Anomaly {
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
}

export interface ClaimAnalysis {
  claimId: string;
  claimType: string;
  policyholderName: string;
  incidentDate: string;
  filedDate: string;
  claimAmount: string;
  policyNumber: string;
  riskScore: number;
  completeness: number;
  consistency: number;
  fraudRisk: number;
  timeliness: number;
  recommendation: 'APPROVE' | 'REVIEW' | 'REJECT';
  executiveSummary: string;
  adjusterNotes: string;
  anomalies: Anomaly[];
  fields: Record<string, string>;
}

export interface ClaimSummary {
  id: number;
  claimRef: string;
  claimType: string;
  policyholderName: string;
  claimAmount: string;
  status: string;
  riskScore: number;
  anomalyCount: number;
  recommendation: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalProcessed: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  reviewCount: number;
  flaggedCount: number;
  averageRiskScore: number;
  byType: Record<string, number>;
}

export interface StatusUpdateRequest {
  status: string;
  adjusterComment?: string;
}

export type ProcessingStep = {
  label: string;
  state: 'pending' | 'active' | 'done';
};
