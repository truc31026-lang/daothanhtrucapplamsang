import React, { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';

interface StudentInfoBannerProps {
  studentName: string;
  studentId: string;
  onSave: (name: string, id: string) => void;
}

export const StudentInfoBanner: React.FC<StudentInfoBannerProps> = ({
  studentName,
  studentId,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(studentName);
  const [draftId, setDraftId] = useState(studentId);
  const [formError, setFormError] = useState<string | null>(null);

  const handleOpenEdit = () => {
    setDraftName(studentName);
    setDraftId(studentId);
    setFormError(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim();
    const cleanedId = draftId.trim();
    if (!cleanedName || !cleanedId) {
      setFormError('Vui lòng nhập đầy đủ họ tên và mã số sinh viên.');
      return;
    }
    onSave(cleanedName, cleanedId);
    setIsEditing(false);
    setFormError(null);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-4 sm:px-5 sm:py-4 flex flex-col gap-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="student-name-input"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Họ và tên sinh viên
            </label>
            <input
              id="student-name-input"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              maxLength={80}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
            />
          </div>

          <div className="w-full sm:w-56 shrink-0">
            <label
              htmlFor="student-id-input"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Mã số sinh viên (MSSV)
            </label>
            <input
              id="student-id-input"
              type="text"
              value={draftId}
              onChange={(e) => setDraftId(e.target.value)}
              placeholder="Ví dụ: 2253010045"
              maxLength={32}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-[#0F4C81] hover:bg-[#0B3B66] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Lưu</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="h-10 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
            >
              <X className="w-3.5 h-3.5" />
              <span>Hủy</span>
            </button>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-xs font-medium text-rose-700">
            {formError}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span>
          Họ và tên:{' '}
          <span className="font-semibold text-slate-900">{studentName}</span>
        </span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span>
          MSSV:{' '}
          <span className="font-mono tabular-nums font-semibold text-[#0F4C81]">
            {studentId}
          </span>
        </span>
      </div>

      <button
        type="button"
        onClick={handleOpenEdit}
        className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 hover:text-[#0F4C81] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C81]"
      >
        <Pencil className="w-3.5 h-3.5" />
        <span>Chỉnh sửa</span>
      </button>
    </div>
  );
};
