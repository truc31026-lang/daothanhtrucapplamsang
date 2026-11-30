import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const STANDARD_DISCLAIMER =
  'Lưu ý miễn trừ trách nhiệm y khoa: Kết quả phân tích được tạo bởi trợ lý AI chỉ mang tính chất tham khảo và phục vụ mục đích học tập, nghiên cứu cho sinh viên ngành Dược. Thông tin này không thay thế cho chẩn đoán, chỉ định điều trị hay tư vấn chuyên môn của bác sĩ và dược sĩ lâm sàng. Không tự ý kê đơn, điều chỉnh liều hoặc ngừng thuốc của bệnh nhân chỉ dựa trên công cụ này.';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseMedications(rawList: unknown): string[] {
  if (!Array.isArray(rawList)) {
    return [];
  }
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of rawList) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 120);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(trimmed);
    }
    if (cleaned.length >= 25) break;
  }

  return cleaned;
}

const SYSTEM_INSTRUCTION = `Bạn là Dược sĩ Lâm sàng cao cấp kiêm giảng viên hướng dẫn sinh viên Dược tại bệnh viện đại học.
Nhiệm vụ của bạn:
1. Chuẩn hóa danh sách thuốc đầu vào (tên hoạt chất quốc tế INN, giữ thông tin hàm lượng nếu có, xác định nhóm dược lý chính bằng tiếng Việt chuẩn y khoa).
2. Phân tích toàn diện các cặp tương tác thuốc-thuốc tiềm ẩn trong danh sách thuốc bệnh nhân đang sử dụng. Nếu có tương tác bậc ba hoặc cộng hưởng nhiều thuốc (ví dụ Triple Whammy), hãy liệt kê rõ từng cặp liên quan và nêu bối cảnh hiệp đồng trong phần hệ quả lâm sàng.
3. Phân loại mức độ nghiêm trọng CHÍNH XÁC theo đúng 3 giá trị tiếng Việt sau:
   - "Nghiêm trọng": Chống chỉ định phối hợp hoặc nguy cơ cao đe dọa tính mạng / tổn thương cơ quan không hồi phục, cần tránh phối hợp hoặc thay thế thuốc ngay.
   - "Trung bình": Có ý nghĩa lâm sàng rõ rệt, cần theo dõi sát thông số cận lâm sàng/lâm sàng, hiệu chỉnh liều hoặc giãn cách thời gian uống thuốc.
   - "Nhẹ": Ảnh hưởng hạn chế về mặt lâm sàng, thường chỉ cần lưu ý theo dõi thêm, ít khi cần đổi phác đồ.
4. Giải thích cơ chế ngắn gọn, súc tích, chuẩn xác về mặt dược lý (nêu rõ enzym CYP, chất vận chuyển P-gp, thay đổi pH/tạo phức chelat, hay đối kháng/hiệp đồng trên thụ thể/cơ quan đích) để sinh viên Dược dễ nắm bắt bản chất.
5. Đưa ra khuyến nghị xử trí thực hành lâm sàng và các thông số cần theo dõi cụ thể (ví dụ: INR, Kali huyết thanh, eGFR/creatinin, CK, QTc, TSH...).
6. Sắp xếp danh sách tương tác theo thứ tự ưu tiên từ "Nghiêm trọng" -> "Trung bình" -> "Nhẹ".
7. Nếu không có tương tác thuốc đáng kể giữa các thuốc đã nhập, trả về mảng interactions rỗng và overallRisk là "Không có tương tác", đồng thời giải thích ngắn gọn trong summary.
8. Luôn sử dụng tiếng Việt học thuật rõ ràng, chính xác, không bịa đặt dữ liệu.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    normalizedMedications: {
      type: Type.ARRAY,
      description: 'Danh sách các thuốc đã được chuẩn hóa tên hoạt chất và phân nhóm dược lý.',
      items: {
        type: Type.OBJECT,
        properties: {
          inputName: { type: Type.STRING, description: 'Tên thuốc người dùng nhập.' },
          genericName: { type: Type.STRING, description: 'Tên hoạt chất quốc tế (INN) chuẩn hóa.' },
          drugClass: { type: Type.STRING, description: 'Nhóm tác dụng dược lý bằng tiếng Việt.' },
        },
        required: ['inputName', 'genericName', 'drugClass'],
      },
    },
    overallRisk: {
      type: Type.STRING,
      description:
        'Mức độ rủi ro cao nhất phát hiện được trong đơn thuốc: "Nghiêm trọng", "Trung bình", "Nhẹ", hoặc "Không có tương tác".',
    },
    summary: {
      type: Type.STRING,
      description: 'Nhận định tổng quan của dược sĩ lâm sàng trong 2-3 câu ngắn gọn.',
    },
    interactions: {
      type: Type.ARRAY,
      description: 'Danh sách các cặp tương tác thuốc tiềm ẩn được phát hiện.',
      items: {
        type: Type.OBJECT,
        properties: {
          drugA: { type: Type.STRING, description: 'Thuốc thứ nhất (tên hoạt chất).' },
          drugB: { type: Type.STRING, description: 'Thuốc thứ hai (tên hoạt chất).' },
          severity: {
            type: Type.STRING,
            description: 'Mức độ nghiêm trọng: chỉ dùng đúng 1 trong 3 giá trị "Nghiêm trọng", "Trung bình", "Nhẹ".',
          },
          mechanismType: {
            type: Type.STRING,
            description: 'Phân loại cơ chế: "Dược động học", "Dược lực học", hoặc "Hỗn hợp".',
          },
          mechanismTag: {
            type: Type.STRING,
            description: 'Từ khóa cơ chế ngắn (3-6 từ, ví dụ: "Ức chế CYP3A4", "Hiệp đồng chống kết tập tiểu cầu").',
          },
          mechanismBrief: {
            type: Type.STRING,
            description: 'Giải thích cơ chế tương tác ngắn gọn, dễ hiểu cho sinh viên Dược (1-2 câu).',
          },
          clinicalEffect: {
            type: Type.STRING,
            description: 'Biểu hiện hoặc nguy cơ lâm sàng chính trên bệnh nhân (1-2 câu).',
          },
          managementRecommendation: {
            type: Type.STRING,
            description: 'Hướng xử trí khuyến nghị cho dược sĩ lâm sàng (1-2 câu).',
          },
        },
        required: [
          'drugA',
          'drugB',
          'severity',
          'mechanismType',
          'mechanismTag',
          'mechanismBrief',
          'clinicalEffect',
          'managementRecommendation',
        ],
      },
    },
    monitoringAdvice: {
      type: Type.ARRAY,
      description: 'Danh sách 2-4 chỉ số lâm sàng hoặc cận lâm sàng cần theo dõi.',
      items: { type: Type.STRING },
    },
    disclaimer: {
      type: Type.STRING,
      description: 'Dòng cảnh báo miễn trừ trách nhiệm y khoa.',
    },
  },
  required: [
    'normalizedMedications',
    'overallRisk',
    'summary',
    'interactions',
    'monitoringAdvice',
    'disclaimer',
  ],
};

function normalizeSeverity(val: unknown): 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ' {
  const s = String(val ?? '').toLowerCase();
  if (s.includes('nghiêm trọng') || s.includes('major') || s.includes('nặng') || s.includes('chống chỉ định')) {
    return 'Nghiêm trọng';
  }
  if (s.includes('trung bình') || s.includes('moderate')) {
    return 'Trung bình';
  }
  return 'Nhẹ';
}

function normalizeMechanismType(val: unknown): 'Dược động học' | 'Dược lực học' | 'Hỗn hợp' {
  const s = String(val ?? '').toLowerCase();
  if (s.includes('hỗn hợp') || (s.includes('động') && s.includes('lực'))) {
    return 'Hỗn hợp';
  }
  if (s.includes('lực')) {
    return 'Dược lực học';
  }
  return 'Dược động học';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/analyze-interactions', async (req: Request, res: Response) => {
    try {
      const medications = parseMedications(req.body?.medications);
      const clinicalContext =
        typeof req.body?.clinicalContext === 'string'
          ? req.body.clinicalContext.trim().slice(0, 500)
          : '';

      if (medications.length < 2) {
        res.status(400).json({
          error: 'Vui lòng nhập ít nhất 2 loại thuốc để kiểm tra tương tác thuốc.',
        });
        return;
      }

      const ai = getGeminiClient();

      const promptParts = [
        `Danh sách thuốc bệnh nhân đang sử dụng (${medications.length} thuốc):`,
        ...medications.map((med, idx) => `${idx + 1}. ${med}`),
      ];

      if (clinicalContext) {
        promptParts.push(`\nThông tin lâm sàng bổ sung: ${clinicalContext}`);
      }

      promptParts.push(
        '\nHãy đóng vai dược sĩ lâm sàng để kiểm tra toàn bộ tương tác thuốc tiềm ẩn giữa các thuốc trên, phân loại mức độ (Nhẹ, Trung bình, Nghiêm trọng), giải thích cơ chế ngắn gọn và đưa ra lưu ý theo dõi.',
      );

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptParts.join('\n'),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Không nhận được phản hồi phân tích từ mô hình AI. Vui lòng thử lại.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);

      const severityOrder: Record<string, number> = {
        'Nghiêm trọng': 0,
        'Trung bình': 1,
        Nhẹ: 2,
      };

      const interactions = Array.isArray(parsed.interactions)
        ? parsed.interactions
            .map((item: Record<string, unknown>) => ({
              drugA: String(item.drugA ?? '').trim() || 'Thuốc A',
              drugB: String(item.drugB ?? '').trim() || 'Thuốc B',
              severity: normalizeSeverity(item.severity),
              mechanismType: normalizeMechanismType(item.mechanismType),
              mechanismTag: String(item.mechanismTag ?? '').trim() || 'Tương tác dược lý',
              mechanismBrief: String(item.mechanismBrief ?? '').trim(),
              clinicalEffect: String(item.clinicalEffect ?? '').trim(),
              managementRecommendation: String(item.managementRecommendation ?? '').trim(),
            }))
            .sort(
              (a: { severity: string }, b: { severity: string }) =>
                (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3),
            )
        : [];

      let overallRisk: 'Nghiêm trọng' | 'Trung bình' | 'Nhẹ' | 'Không có tương tác' =
        'Không có tương tác';
      if (interactions.some((i: { severity: string }) => i.severity === 'Nghiêm trọng')) {
        overallRisk = 'Nghiêm trọng';
      } else if (interactions.some((i: { severity: string }) => i.severity === 'Trung bình')) {
        overallRisk = 'Trung bình';
      } else if (interactions.some((i: { severity: string }) => i.severity === 'Nhẹ')) {
        overallRisk = 'Nhẹ';
      }

      const normalizedMedications = Array.isArray(parsed.normalizedMedications)
        ? parsed.normalizedMedications.map((m: Record<string, unknown>) => ({
            inputName: String(m.inputName ?? '').trim(),
            genericName: String(m.genericName ?? '').trim(),
            drugClass: String(m.drugClass ?? '').trim(),
          }))
        : medications.map((m) => ({
            inputName: m,
            genericName: m,
            drugClass: 'Chưa phân loại',
          }));

      const monitoringAdvice = Array.isArray(parsed.monitoringAdvice)
        ? parsed.monitoringAdvice
            .map((tip: unknown) => String(tip ?? '').trim())
            .filter(Boolean)
        : [];

      res.json({
        normalizedMedications,
        overallRisk,
        summary:
          String(parsed.summary ?? '').trim() ||
          (interactions.length === 0
            ? 'Không ghi nhận tương tác thuốc có ý nghĩa lâm sàng giữa các hoạt chất đã nhập.'
            : `Phát hiện ${interactions.length} cặp tương tác thuốc cần lưu ý trong phác đồ hiện tại.`),
        interactions,
        monitoringAdvice,
        disclaimer: STANDARD_DISCLAIMER,
      });
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Error analyzing drug interactions:', err);

      if (err?.message === 'MISSING_API_KEY') {
        res.status(500).json({
          error:
            'Chưa cấu hình khóa API Gemini trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
        });
        return;
      }

      if (err?.status === 403 || err?.message?.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error:
            'Khóa API không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.',
        });
        return;
      }

      if (err?.status === 429 || err?.message?.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Hệ thống đang quá tải hoặc vượt hạn mức yêu cầu. Vui lòng thử lại sau giây lát.',
        });
        return;
      }

      res.status(500).json({
        error: 'Đã xảy ra lỗi khi phân tích tương tác thuốc. Vui lòng thử lại.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
