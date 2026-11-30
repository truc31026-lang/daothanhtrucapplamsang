import type { SampleClinicalCase } from '../types/pharmacology';

export const MEDICAL_DISCLAIMER_TEXT =
  'Lưu ý miễn trừ trách nhiệm y khoa: Kết quả phân tích được tạo bởi trợ lý AI chỉ mang tính chất tham khảo và phục vụ mục đích học tập, nghiên cứu cho sinh viên ngành Dược. Thông tin này không thay thế cho chẩn đoán, chỉ định điều trị hay tư vấn chuyên môn của bác sĩ và dược sĩ lâm sàng. Không tự ý kê đơn, điều chỉnh liều hoặc ngừng thuốc của bệnh nhân chỉ dựa trên công cụ này.';

export const SAMPLE_CLINICAL_CASES: SampleClinicalCase[] = [
  {
    id: 'anticoag-cardio',
    title: 'Tim mạch & Kháng đông đa trị liệu',
    specialty: 'Nội tim mạch',
    medicationsText: 'Warfarin 5mg, Aspirin 81mg, Omeprazole 20mg, Amiodarone 200mg',
    clinicalContext: 'Bệnh nhân nam 68 tuổi, rung nhĩ kèm bệnh mạch vành mạn.',
    learningFocus: 'Ức chế CYP2C9/2C19 và cộng hợp nguy cơ xuất huyết tiêu hóa.',
  },
  {
    id: 'statin-macrolide',
    title: 'Rối loạn lipid máu & Kháng sinh',
    specialty: 'Nhiễm khuẩn hô hấp',
    medicationsText: 'Simvastatin 40mg, Clarithromycin 500mg, Amlodipine 5mg',
    clinicalContext: 'Bệnh nhân 59 tuổi đang điều trị viêm phổi cộng đồng ngoại trú.',
    learningFocus: 'Ức chế mạnh CYP3A4 làm tăng nồng độ statin gây tiêu cơ vân.',
  },
  {
    id: 'renal-triple-whammy',
    title: 'Tăng huyết áp & Đau khớp (Triple Whammy)',
    specialty: 'Cơ xương khớp · Thận',
    medicationsText: 'Enalapril 10mg, Spironolactone 25mg, Ibuprofen 400mg, Furosemide 40mg',
    clinicalContext: 'Bệnh nhân nữ 64 tuổi, suy tim nhẹ kèm thoái hóa khớp gối.',
    learningFocus: 'Suy giảm tưới máu cầu thận cấp và nguy cơ tăng kali máu.',
  },
  {
    id: 'thyroid-absorption',
    title: 'Suy giáp & Bảo vệ dạ dày',
    specialty: 'Nội tiết',
    medicationsText: 'Levothyroxine 50mcg, Calcium carbonate 500mg, Omeprazole 20mg',
    clinicalContext: 'Bệnh nhân nữ 45 tuổi uống đồng thời các thuốc vào buổi sáng.',
    learningFocus: 'Tạo phức chelat và thay đổi pH dạ dày làm giảm hấp thu thuốc.',
  },
];

export const COMMON_DRUG_SUGGESTIONS: string[] = [
  'Warfarin',
  'Aspirin',
  'Clopidogrel',
  'Omeprazole',
  'Metformin',
  'Simvastatin',
  'Atorvastatin',
  'Clarithromycin',
  'Amiodarone',
  'Enalapril',
  'Spironolactone',
  'Ibuprofen',
  'Levothyroxine',
  'Digoxin',
];
