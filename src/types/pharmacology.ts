export type InteractionSeverity = 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ';

export type MechanismCategory = 'Dược động học' | 'Dược lực học' | 'Hỗn hợp';

export interface NormalizedMedication {
  inputName: string;
  genericName: string;
  drugClass: string;
}

export interface DrugInteraction {
  drugA: string;
  drugB: string;
  severity: InteractionSeverity;
  mechanismType: MechanismCategory;
  mechanismTag: string;
  mechanismBrief: string;
  clinicalEffect: string;
  managementRecommendation: string;
}

export interface InteractionAnalysisResult {
  normalizedMedications: NormalizedMedication[];
  overallRisk: InteractionSeverity | 'Không có tương tác';
  summary: string;
  interactions: DrugInteraction[];
  monitoringAdvice: string[];
  disclaimer: string;
}

export interface AnalysisHistoryEntry {
  id: string;
  createdAt: string;
  medications: string[];
  clinicalContext: string;
  result: InteractionAnalysisResult;
}

export interface SampleClinicalCase {
  id: string;
  title: string;
  specialty: string;
  medicationsText: string;
  clinicalContext: string;
  learningFocus: string;
}
