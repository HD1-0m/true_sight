
export interface EnsembleResult {
  pixelCnn: number;
  ganDiffusion: number;
  prnuNoise: number;
  geometricConsistency: number;
  metadataIntegrity: number;
  resamplingTraces: number;
}

export interface ForensicAnalysis {
  probability: number;
  verdict: string;
  confidence: number;
  ensemble: EnsembleResult;
  reasoning: string[];
  findings: {
    type: string;
    location: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
  }[];
  technicalBrief: string;
}

export enum DetectionStatus {
  IDLE = 'IDLE',
  INGEST = 'INGEST',
  PREPROCESS = 'PREPROCESS',
  METADATA = 'METADATA',
  NEURAL_SCAN = 'NEURAL_SCAN',
  FUSION = 'FUSION',
  EXPLAIN = 'EXPLAIN',
  ARCHIVE = 'ARCHIVE',
  ERROR = 'ERROR'
}

export enum DetectionMode {
  AUTO = 'AUTO',
  DEEP_AUDIT = 'DEEP_AUDIT',
  PERMISSIVE = 'PERMISSIVE'
}
