import React from 'react';
import { History, Trash2, ArrowUpRight } from 'lucide-react';
import type { AnalysisHistoryEntry } from '../types/pharmacology';

interface SessionHistorySectionProps {
  entries: AnalysisHistoryEntry[];
  onLoadEntry: (entry: AnalysisHistoryEntry) => void;
  onClearHistory: () => void;
}

export const SessionHistorySection: React.FC<SessionHistorySectionProps> = ({
  entries,
  onLoadEntry,
  onClearHistory,
}) => {
  return (
    <section
      id="session-history"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-500 shrink-0" />
          <h2 className="text-base font-semibold text-slate-900">
            Lịch sử tra cứu gần đây ({entries.length})
          </h2>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa lịch sử</span>
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          Chưa có phiên phân tích nào được lưu. Các lần tra cứu của bạn sẽ hiển thị tại đây để tiện đối chiếu lại.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {entries.map((entry) => {
            const majorCount = entry.result.interactions.filter(
              (i) => i.severity === 'Nghiêm trọng',
            ).length;
            const totalCount = entry.result.interactions.length;
            const timeLabel = new Date(entry.createdAt).toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={entry.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-mono text-slate-900 truncate">
                    {entry.medications.join(', ')}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span>{timeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.medications.length} thuốc</span>
                    <span aria-hidden="true">·</span>
                    <span>{totalCount} tương tác</span>
                    {majorCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-rose-700">
                          {majorCount} nghiêm trọng
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLoadEntry(entry)}
                  className="px-3.5 py-2 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 hover:text-[#0F4C81] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
                >
                  <span>Xem lại</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
