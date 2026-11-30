import React from 'react';
import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';

export const SeverityGuideSection: React.FC = () => {
  return (
    <section
      id="severity-guide"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
    >
      <div className="max-w-2xl">
        <h2 className="text-lg font-bold text-slate-900">
          Thang phân loại mức độ & Khung cơ chế tương tác thuốc
        </h2>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
          Tài liệu tóm tắt dành cho sinh viên Dược khi biện luận ca lâm sàng và đề xuất can thiệp dược.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-100">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-rose-800">
            <AlertOctagon className="w-4 h-4 shrink-0" />
            <span>Nghiêm trọng (Major)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Nguy cơ gây biến cố đe dọa tính mạng, nhập viện hoặc tổn thương cơ quan vĩnh viễn. Thường chống chỉ định phối hợp hoặc yêu cầu đổi sang hoạt chất khác an toàn hơn.
          </p>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Trung bình (Moderate)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Làm giảm hiệu lực điều trị hoặc tăng độc tính đáng kể. Có thể duy trì phác đồ nếu hiệu chỉnh liều, giãn cách thời điểm uống (≥ 2–4 giờ) và theo dõi chặt xét nghiệm.
          </p>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-sky-800">
            <Info className="w-4 h-4 shrink-0" />
            <span>Nhẹ (Minor)</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Ảnh hưởng lâm sàng tối thiểu hoặc chỉ xuất hiện trên một số đối tượng nhạy cảm. Hiếm khi đòi hỏi thay đổi phác đồ nhưng cần giải thích rõ cho bệnh nhân.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-900">
            01. Cơ chế Dược động học (ADME)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Thuốc này làm thay đổi nồng độ của thuốc kia tại vị trí tác dụng qua 4 khâu: Hấp thu (tạo phức chelat, thay đổi pH dạ dày, P-gp ruột), Phân bố (cạnh tranh gắn protein huyết tương), Chuyển hóa (cảm ứng hoặc ức chế CYP450 như CYP3A4, CYP2C9, CYP2C19, CYP2D6) và Thải trừ (cạnh tranh bài tiết ống thận).
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-900">
            02. Cơ chế Dược lực học (PD)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Các thuốc tác động trên cùng thụ thể, con đường sinh lý hoặc cơ quan đích mà không nhất thiết làm thay đổi nồng độ huyết tương: hiệp đồng cộng/tăng mức (tăng nguy cơ xuất huyết, hạ đường huyết, kéo dài QTc, tăng kali máu) hoặc đối kháng làm mất tác dụng điều trị.
          </p>
        </div>
      </div>
    </section>
  );
};
