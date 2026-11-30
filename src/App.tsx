/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { InteractionResultsPanel } from './components/InteractionResultsPanel';
import { SeverityGuideSection } from './components/SeverityGuideSection';
import { SessionHistorySection } from './components/SessionHistorySection';
import { StudentInfoBanner } from './components/StudentInfoBanner';
import type {
  AnalysisHistoryEntry,
  InteractionAnalysisResult,
  SampleClinicalCase,
} from './types/pharmacology';

const HISTORY_STORAGE_KEY = 'duoc_lam_sang_interaction_history_v1';
const STUDENT_INFO_STORAGE_KEY = 'duoc_lam_sang_student_info_v2';

function parseMedicationsFromText(text: string): string[] {
  const parts = text
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }
  return unique;
}

export default function App() {
  const [rawInput, setRawInput] = useState<string>('');
  const [clinicalContext, setClinicalContext] = useState<string>('');
  const [result, setResult] = useState<InteractionAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<{ name: string; id: string }>(() => {
    try {
      const saved = localStorage.getItem(STUDENT_INFO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.name === 'string' && typeof parsed?.id === 'string') {
          return { name: parsed.name, id: parsed.id };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { name: 'Đào Thanh Trúc', id: '26250001' };
  });
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  const parsedMedications = useMemo(() => parseMedicationsFromText(rawInput), [rawInput]);

  const runAnalysis = async (medsToAnalyze: string[], contextText: string) => {
    if (medsToAnalyze.length < 2) {
      setValidationError('Vui lòng nhập ít nhất 2 loại thuốc để kiểm tra tương tác.');
      return;
    }

    setValidationError(null);
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/analyze-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications: medsToAnalyze,
          clinicalContext: contextText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Không thể phân tích tương tác thuốc. Vui lòng thử lại.',
        );
      }

      const analysisResult = data as InteractionAnalysisResult;
      setResult(analysisResult);

      const newEntry: AnalysisHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        medications: medsToAnalyze,
        clinicalContext: contextText,
        result: analysisResult,
      };
      setHistory((prev) => [newEntry, ...prev].slice(0, 12));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Lỗi kết nối máy chủ. Vui lòng thử lại.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = () => {
    runAnalysis(parsedMedications, clinicalContext);
  };

  const handleRawInputChange = (value: string) => {
    setRawInput(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleRemoveMedication = (medToRemove: string) => {
    const remaining = parsedMedications.filter((m) => m !== medToRemove);
    setRawInput(remaining.join(', '));
    setValidationError(null);
  };

  const handleAddMedication = (medToAdd: string) => {
    const cleaned = medToAdd.trim();
    if (!cleaned) return;
    if (parsedMedications.some((m) => m.toLowerCase() === cleaned.toLowerCase())) {
      return;
    }
    const nextList = [...parsedMedications, cleaned];
    setRawInput(nextList.join(', '));
    setValidationError(null);
  };

  const handleSelectSampleCase = (sample: SampleClinicalCase) => {
    setRawInput(sample.medicationsText);
    setClinicalContext(sample.clinicalContext);
    setValidationError(null);
    const meds = parseMedicationsFromText(sample.medicationsText);
    runAnalysis(meds, sample.clinicalContext);
  };

  const handleLoadHistoryEntry = (entry: AnalysisHistoryEntry) => {
    setRawInput(entry.medications.join(', '));
    setClinicalContext(entry.clinicalContext);
    setResult(entry.result);
    setError(null);
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetSession = () => {
    setRawInput('');
    setClinicalContext('');
    setResult(null);
    setError(null);
    setValidationError(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const hasActiveContent = Boolean(rawInput.trim() || clinicalContext.trim() || result || error);

  const handleSaveStudentInfo = (name: string, id: string) => {
    const next = { name, id };
    setStudentInfo(next);
    try {
      localStorage.setItem(STUDENT_INFO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header onResetSession={handleResetSession} hasActiveContent={hasActiveContent} />

      <main id="workspace" className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <StudentInfoBanner
          studentName={studentInfo.name}
          studentId={studentInfo.id}
          onSave={handleSaveStudentInfo}
        />

        <div className="space-y-1.5 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            Hỗ trợ sinh viên Dược phân tích tương tác thuốc-thuốc tiềm ẩn, phân tầng mức độ nghiêm trọng và giải thích cơ chế theo vai trò dược sĩ lâm sàng.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-6">
          <MedicationInputPanel
            rawInput={rawInput}
            onRawInputChange={handleRawInputChange}
            parsedMedications={parsedMedications}
            onRemoveMedication={handleRemoveMedication}
            onAddMedication={handleAddMedication}
            clinicalContext={clinicalContext}
            onClinicalContextChange={setClinicalContext}
            onAnalyze={handleAnalyze}
            onSelectSampleCase={handleSelectSampleCase}
            isLoading={isLoading}
            validationError={validationError}
          />

          <InteractionResultsPanel
            result={result}
            isLoading={isLoading}
            error={error}
            onRetry={handleAnalyze}
          />
        </div>

        <SeverityGuideSection />

        <SessionHistorySection
          entries={history}
          onLoadEntry={handleLoadHistoryEntry}
          onClearHistory={handleClearHistory}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc · Tài liệu hỗ trợ học tập Dược lâm sàng</span>
          <span>Chỉ phục vụ mục đích học tập &amp; tham khảo chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
