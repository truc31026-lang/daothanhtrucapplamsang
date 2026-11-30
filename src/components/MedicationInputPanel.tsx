import React, { useState } from 'react';
import { Plus, Search, X, FileText, Loader2 } from 'lucide-react';
import { COMMON_DRUG_SUGGESTIONS, SAMPLE_CLINICAL_CASES } from '../data/sampleCases';
import type { SampleClinicalCase } from '../types/pharmacology';

interface MedicationInputPanelProps {
  rawInput: string;
  onRawInputChange: (value: string) => void;
  parsedMedications: string[];
  onRemoveMedication: (medToRemove: string) => void;
  onAddMedication: (medToAdd: string) => void;
  clinicalContext: string;
  onClinicalContextChange: (value: string) => void;
  onAnalyze: () => void;
  onSelectSampleCase: (sample: SampleClinicalCase) => void;
  isLoading: boolean;
  validationError: string | null;
}

export const MedicationInputPanel: React.FC<MedicationInputPanelProps> = ({
  rawInput,
  onRawInputChange,
  parsedMedications,
  onRemoveMedication,
  onAddMedication,
  clinicalContext,
  onClinicalContextChange,
  onAnalyze,
  onSelectSampleCase,
  isLoading,
  validationError,
}) => {
  const [quickDrug, setQuickDrug] = useState('');

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickDrug.trim();
    if (!cleaned) return;
    onAddMedication(cleaned);
    setQuickDrug('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading) {
        onAnalyze();
      }
    }
  };

  const availableSuggestions = COMMON_DRUG_SUGGESTIONS.filter(
    (drug) => !parsedMedications.some((m) => m.toLowerCase().includes(drug.toLowerCase())),
  ).slice(0, 6);

  return (
    <aside className="w-full lg:w-[400px] xl:w-[430px] shrink-0 space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h2 className="text-base font-semibold text-slate-900">
            Danh sách thuốc bệnh nhân đang dùng
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
            {parsedMedications.length} thuốc
          </span>
        </div>
        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          Nhập tên hoạt chất hoặc biệt dược, phân cách bằng dấu phẩy, chấm phẩy hoặc xuống dòng.
        </p>

        <div className="space-y-4">
          <div>
            <label htmlFor="medication-list-input" className="sr-only">
              Ô nhập danh sách các loại thuốc bệnh nhân đang dùng
            </label>
            <textarea
              id="medication-list-input"
              rows={4}
              value={rawInput}
              onChange={(e) => onRawInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={'Ví dụ:\nWarfarin 5mg, Aspirin 81mg\nOmeprazole 20mg, Amiodarone 200mg'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 transition-colors resize-y min-h-[108px]"
            />
          </div>

          {parsedMedications.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-600">
                Thuốc đã nhận diện ({parsedMedications.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {parsedMedications.map((med) => (
                  <span
                    key={med}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800"
                  >
                    <span className="truncate max-w-[180px]">{med}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveMedication(med)}
                      aria-label={`Xóa ${med}`}
                      className="text-slate-400 hover:text-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F4C81] rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleQuickAddSubmit} className="flex items-center gap-2">
            <label htmlFor="quick-add-drug" className="sr-only">
              Thêm nhanh một thuốc
            </label>
            <input
              id="quick-add-drug"
              type="text"
              value={quickDrug}
              onChange={(e) => setQuickDrug(e.target.value)}
              placeholder="Thêm nhanh một hoạt chất..."
              className="flex-1 min-w-0 h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 transition-colors"
            />
            <button
              type="submit"
              disabled={!quickDrug.trim()}
              className="h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm</span>
            </button>
          </form>

          {availableSuggestions.length > 0 && (
            <div className="pt-1">
              <div className="text-xs text-slate-500 mb-1.5">Gợi ý hoạt chất phổ biến:</div>
              <div className="flex flex-wrap gap-1.5">
                {availableSuggestions.map((drug) => (
                  <button
                    key={drug}
                    type="button"
                    onClick={() => onAddMedication(drug)}
                    className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-xs text-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
                  >
                    + {drug}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <label
              htmlFor="clinical-context-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Bối cảnh lâm sàng bổ sung (tùy chọn)
            </label>
            <input
              id="clinical-context-input"
              type="text"
              value={clinicalContext}
              onChange={(e) => onClinicalContextChange(e.target.value)}
              placeholder="Ví dụ: Nam 70 tuổi, eGFR 40 mL/phút, tiền sử loét dạ dày"
              className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 transition-colors"
            />
          </div>

          {validationError && (
            <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {validationError}
            </p>
          )}

          <button
            type="button"
            onClick={onAnalyze}
            disabled={isLoading}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0F4C81] hover:bg-[#0B3B66] active:bg-[#082E50] disabled:opacity-65 disabled:cursor-wait text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F4C81]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang phân tích tương tác...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Phân tích</span>
              </>
            )}
          </button>
          <div className="text-[11px] text-slate-400 text-center">
            Nhấn Ctrl + Enter để phân tích nhanh
          </div>
        </div>
      </section>

      <section id="sample-cases" className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Ca lâm sàng mẫu cho sinh viên</h3>
          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Chọn một ca bệnh để nạp nhanh danh sách thuốc và xem phân tích mẫu từ dược sĩ AI.
        </p>

        <div className="divide-y divide-slate-100">
          {SAMPLE_CLINICAL_CASES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSampleCase(sample)}
              disabled={isLoading}
              className="w-full text-left py-3 first:pt-0 last:pb-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] rounded disabled:opacity-50"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-slate-900 group-hover:text-[#0F4C81] transition-colors">
                  {sample.title}
                </span>
                <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                  {sample.specialty}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-600 mt-1 truncate">
                {sample.medicationsText}
              </p>
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                {sample.learningFocus}
              </p>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};
