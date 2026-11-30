import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Info,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT } from '../data/sampleCases';
import type {
  DrugInteraction,
  InteractionAnalysisResult,
  InteractionSeverity,
} from '../types/pharmacology';

interface InteractionResultsPanelProps {
  result: InteractionAnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

type SeverityFilter = 'Tất cả' | InteractionSeverity;

function getSeverityVisual(severity: InteractionSeverity | 'Không có tương tác') {
  switch (severity) {
    case 'Nghiêm trọng':
      return {
        label: 'Nghiêm trọng',
        textColor: 'text-rose-800',
        surfaceClass: 'bg-rose-50 border-rose-200 text-rose-800',
        icon: AlertOctagon,
      };
    case 'Trung bình':
      return {
        label: 'Trung bình',
        textColor: 'text-amber-800',
        surfaceClass: 'bg-amber-50 border-amber-200 text-amber-800',
        icon: AlertTriangle,
      };
    case 'Nhẹ':
      return {
        label: 'Nhẹ',
        textColor: 'text-sky-800',
        surfaceClass: 'bg-sky-50 border-sky-200 text-sky-800',
        icon: Info,
      };
    default:
      return {
        label: 'Không phát hiện tương tác đáng kể',
        textColor: 'text-emerald-800',
        surfaceClass: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        icon: CheckCircle2,
      };
  }
}

export const InteractionResultsPanel: React.FC<InteractionResultsPanelProps> = ({
  result,
  isLoading,
  error,
  onRetry,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('Tất cả');

  useEffect(() => {
    setSeverityFilter('Tất cả');
  }, [result]);

  if (isLoading) {
    return (
      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-[#0F4C81]">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Dược sĩ lâm sàng đang phân tích phác đồ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chuẩn hóa hoạt chất · Đối chiếu cặp tương tác · Tổng hợp cơ chế dược động học & dược lực học
            </p>
          </div>
        </div>

        <div className="space-y-4 animate-pulse">
          <div className="h-20 bg-slate-100 rounded-lg" />
          <div className="h-32 bg-slate-100 rounded-lg" />
          <div className="h-32 bg-slate-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-rose-900">
                Không thể hoàn tất phân tích
              </h3>
              <p className="text-sm text-rose-800 mt-1">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 min-h-[40px] rounded-lg border border-rose-300 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </div>

        <MedicalDisclaimerBox disclaimer={MEDICAL_DISCLAIMER_TEXT} />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-8">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="space-y-2 max-w-xl">
              <div className="text-xs font-medium text-[#0F4C81]">
                Phân tích tương tác thuốc-thuốc theo tiếp cận dược lâm sàng
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
                Sẵn sàng kiểm tra phác đồ điều trị
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Nhập từ 2 loại thuốc trở lên ở cột bên trái và nhấn <strong className="font-semibold text-slate-900">Phân tích</strong>. Trợ lý AI sẽ đóng vai dược sĩ lâm sàng để sàng lọc tương tác tiềm ẩn, phân tầng mức độ nghiêm trọng và giải thích cơ chế cốt lõi.
              </p>
            </div>

            <div className="shrink-0 hidden sm:block">
              <svg
                width="148"
                height="112"
                viewBox="0 0 148 112"
                fill="none"
                aria-hidden="true"
                className="text-slate-300"
              >
                <rect x="1" y="1" width="146" height="110" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
                <circle cx="44" cy="44" r="16" fill="#FFFFFF" stroke="#0F4C81" strokeWidth="1.5" />
                <text x="44" y="48" textAnchor="middle" fill="#0F4C81" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  Rx A
                </text>
                <circle cx="104" cy="44" r="16" fill="#FFFFFF" stroke="#0F4C81" strokeWidth="1.5" />
                <text x="104" y="48" textAnchor="middle" fill="#0F4C81" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  Rx B
                </text>
                <path d="M63 44H85" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 3" />
                <path d="M74 44V74" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="34" y="74" width="80" height="22" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
                <text x="74" y="88" textAnchor="middle" fill="#334155" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  PK / PD CHECK
                </text>
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-800 mb-1.5">
                <Info className="w-4 h-4 shrink-0" />
                <span>Mức độ Nhẹ</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tương tác ít ảnh hưởng lâm sàng, thường không cần đổi thuốc, chỉ lưu ý theo dõi thêm.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 mb-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Mức độ Trung bình</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Có thể làm thay đổi hiệu quả hoặc độc tính; cân nhắc chỉnh liều, giãn cách giờ uống và theo dõi sát.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-800 mb-1.5">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>Mức độ Nghiêm trọng</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Nguy cơ biến cố nặng hoặc đe dọa tính mạng; tránh phối hợp đồng thời hoặc thay thế hoạt chất.
              </p>
            </div>
          </div>
        </div>

        <MedicalDisclaimerBox disclaimer={MEDICAL_DISCLAIMER_TEXT} />
      </div>
    );
  }

  const majorCount = result.interactions.filter((i) => i.severity === 'Nghiêm trọng').length;
  const moderateCount = result.interactions.filter((i) => i.severity === 'Trung bình').length;
  const minorCount = result.interactions.filter((i) => i.severity === 'Nhẹ').length;

  const filteredInteractions =
    severityFilter === 'Tất cả'
      ? result.interactions
      : result.interactions.filter((i) => i.severity === severityFilter);

  const overallVisual = getSeverityVisual(result.overallRisk);
  const OverallIcon = overallVisual.icon;

  const filterOptions: { label: SeverityFilter; count: number }[] = [
    { label: 'Tất cả', count: result.interactions.length },
    { label: 'Nghiêm trọng', count: majorCount },
    { label: 'Trung bình', count: moderateCount },
    { label: 'Nhẹ', count: minorCount },
  ];

  return (
    <div className="flex-1 min-w-0 space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">
              Kết quả đánh giá của Dược sĩ Lâm sàng
            </div>
            <div className={`inline-flex items-center gap-2 text-base font-bold ${overallVisual.textColor}`}>
              <OverallIcon className="w-5 h-5 shrink-0" />
              <span>Mức độ rủi ro tổng thể: {overallVisual.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
            <span>{result.normalizedMedications.length} thuốc</span>
            <span aria-hidden="true">·</span>
            <span>{majorCount} nghiêm trọng</span>
            <span aria-hidden="true">·</span>
            <span>{moderateCount} trung bình</span>
            <span aria-hidden="true">·</span>
            <span>{minorCount} nhẹ</span>
          </div>
        </div>

        <p className="text-[15px] text-slate-700 leading-relaxed max-w-3xl">
          {result.summary}
        </p>

        {result.normalizedMedications.length > 0 && (
          <div className="pt-2">
            <h3 className="text-xs font-semibold text-slate-700 mb-2.5">
              Chuẩn hóa danh mục thuốc trong đơn
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2 px-3 font-medium w-10">#</th>
                    <th className="py-2 px-3 font-medium">Thuốc nhập vào</th>
                    <th className="py-2 px-3 font-medium">Hoạt chất chuẩn (INN)</th>
                    <th className="py-2 px-3 font-medium">Nhóm dược lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.normalizedMedications.map((med, idx) => (
                    <tr key={`${med.inputName}-${idx}`} className="text-slate-700">
                      <td className="py-2 px-3 font-mono tabular-nums text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2 px-3 font-medium text-slate-900">{med.inputName}</td>
                      <td className="py-2 px-3 font-mono text-[#0F4C81]">{med.genericName}</td>
                      <td className="py-2 px-3 text-slate-600">{med.drugClass}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Chi tiết tương tác thuốc tiềm ẩn
          </h3>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
            >
              {filterOptions.map((opt) => {
                const isActive = severityFilter === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSeverityFilter(opt.label)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81] ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label} ({opt.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Không ghi nhận tương tác thuốc có ý nghĩa lâm sàng
              </h4>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Các hoạt chất trong danh sách hiện tại không cho thấy tương tác dược động học hay dược lực học đáng kể. Vẫn cần đối chiếu liều dùng thực tế, chức năng gan thận và tiền sử dị ứng của từng người bệnh.
              </p>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
            Không có cặp tương tác nào thuộc mức độ &ldquo;{severityFilter}&rdquo; trong phác đồ này.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((interaction, idx) => (
              <InteractionCard key={`${interaction.drugA}-${interaction.drugB}-${idx}`} interaction={interaction} />
            ))}
          </div>
        )}
      </section>

      {result.monitoringAdvice.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList className="w-4 h-4 text-[#0F4C81] shrink-0" />
            <h3 className="text-sm font-semibold text-slate-900">
              Thông số lâm sàng & cận lâm sàng cần theo dõi
            </h3>
          </div>
          <ul className="space-y-2">
            {result.monitoringAdvice.map((advice, idx) => (
              <li key={idx} className="flex items-baseline gap-2.5 text-sm text-slate-700 leading-relaxed">
                <span className="font-mono tabular-nums text-xs text-slate-400 shrink-0">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{advice}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <MedicalDisclaimerBox disclaimer={result.disclaimer || MEDICAL_DISCLAIMER_TEXT} />
    </div>
  );
};

const InteractionCard: React.FC<{ interaction: DrugInteraction }> = ({ interaction }) => {
  const visual = getSeverityVisual(interaction.severity);
  const SeverityIcon = visual.icon;

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="space-y-1">
          <h4 className="text-base font-bold text-slate-900">
            {interaction.drugA} <span className="text-slate-400 font-normal mx-1">↔</span> {interaction.drugB}
          </h4>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{interaction.mechanismType}</span>
            <span aria-hidden="true">·</span>
            <span>{interaction.mechanismTag}</span>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-center ${visual.surfaceClass}`}
        >
          <SeverityIcon className="w-3.5 h-3.5 shrink-0" />
          <span>Mức độ: {visual.label}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500">Cơ chế ngắn gọn</div>
          <p className="text-slate-700 leading-relaxed">{interaction.mechanismBrief}</p>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500">Hệ quả lâm sàng</div>
          <p className="text-slate-700 leading-relaxed">{interaction.clinicalEffect}</p>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500">Hướng xử trí gợi ý</div>
          <p className="text-slate-800 font-medium leading-relaxed">
            {interaction.managementRecommendation}
          </p>
        </div>
      </div>
    </article>
  );
};

const MedicalDisclaimerBox: React.FC<{ disclaimer: string }> = ({ disclaimer }) => (
  <aside
    aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
    className="border border-slate-300 bg-slate-100/80 rounded-xl p-5 flex items-start gap-3"
  >
    <ShieldAlert className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
    <p className="text-xs text-slate-700 leading-relaxed">{disclaimer}</p>
  </aside>
);
