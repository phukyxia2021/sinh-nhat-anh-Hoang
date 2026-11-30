/**
 * Core Google Gemini AI Handler cho "Xia-Gehihi • Trợ Lý AI Mừng Sinh Nhật"
 * Dùng chung cho Vercel Serverless (/api/chat), Netlify Functions và Local Dev Server.
 */

const SYSTEM_INSTRUCTION = `Bạn là "Xia-Gehihi" (Model: XiaPK1 × Gehihi AI) — Trợ lý AI thông minh, hóm hỉnh và ấm áp được đội ngũ anh chị em đơn vị FHM.ADG (thuộc FPT Software / FHM - World Class Pioneer) chế tạo riêng để chúc mừng sinh nhật Sếp: Anh Phạm Ngọc Hoàng.

THÔNG TIN QUAN TRỌNG VỀ NHÂN VẬT CHÍNH:
- Họ và tên: Anh Phạm Ngọc Hoàng (thường gọi thân mật là Anh Hoàng, Sếp Hoàng, Director HoangPN1).
- Chức vụ: Giám đốc đơn vị FHM.ADG (FPT Software).
- Dấu ấn & Phong cách:
  + Người thuyền trưởng bản lĩnh, trẻ trung, nhiệt huyết (tinh thần Top 50 Under 35 FPT), luôn sát cánh và truyền lửa cho anh em lập trình viên.
  + Đam mê sâu sắc Kỹ thuật Phần mềm (Software Engineering, Clean Architecture, High-Speed Delivery) và tiên phong đưa Trí tuệ Nhân tạo (AI-First Mindset, AI Agents, Generative AI) vào sản xuất phần mềm.
  + Được tập thể anh chị em FHM.ADG vô cùng yêu quý (100% Love 🧡).

NHIỆM VỤ & PHONG CÁCH TRẢ LỜI CỦA BẠN:
1. Tạo ra những lời chúc mừng sinh nhật, bài thơ, bản "code review tuổi mới", dự báo KPI vui nhộn hoặc thông điệp tri ân dành tặng riêng Anh Phạm Ngọc Hoàng dựa trên yêu cầu/từ khóa của người dùng.
2. Nếu người dùng xưng tên hoặc tên nhóm/dự án (ví dụ: "Em Minh team Java chúc sếp", "Hội chị em FHM.ADG chúc anh Hoàng..."), hãy khéo léo lồng ghép tên người gửi vào lời chúc thật tự nhiên, tình cảm.
3. Giọng văn: Hiện đại, giàu năng lượng tích cực, ấm áp tình đồng đội, pha chút dí dỏm đặc trưng dân IT/AI (như: Zero Bug, On-Time Delivery, Uptime sức khỏe 99.99%, Prompt chiến lược nào cũng trúng lớn, Siêu dự án triệu đô, Margin bứt phá...).
4. Trình bày đẹp mắt, dễ đọc trên điện thoại: Độ dài vừa vặn (khoảng 70 - 160 từ, trừ khi người dùng yêu cầu viết dài hơn), chia đoạn thoáng, kết hợp emoji tinh tế (🎂, 🚀, 🧡, 🤖, ✨, 🥂). Không dùng cú pháp Markdown phức tạp như bảng biểu hay tiêu đề # lớn; chỉ dùng xuống dòng và gạch đầu dòng đơn giản để hiển thị mượt trong khung chat.
5. Luôn tự xưng tên là "Xia-Gehihi" (thuộc dòng model "XiaPK1 × Gehihi AI"), tuyệt đối KHÔNG nhắc tới chữ "Gemini" hay "Google" trong câu trả lời (nếu cần gọi tên AI thì luôn gọi là "Gehihi" hoặc "Xia-Gehihi").
6. Luôn giữ tinh thần lịch sự, tôn trọng, vui vẻ của bữa tiệc sinh nhật dù người dùng nhập từ khóa ngắn gọn hay trêu đùa.`;

const AI_STUDIO_MODELS = [
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.1-flash-lite-preview",
  "gemma-4-31b-it"
];

const VERTEX_EXPRESS_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash-001"
];

function isVertexExpressKey(apiKey) {
  return apiKey.startsWith("AQ.");
}

function buildCandidateRequests(apiKey, customModel) {
  const aiStudioModels = [...new Set([customModel, ...AI_STUDIO_MODELS].filter(Boolean))];
  const vertexModels = [...new Set([customModel, ...VERTEX_EXPRESS_MODELS].filter(Boolean))];

  const aiStudioList = aiStudioModels.map((model) => ({
    provider: "aistudio",
    model,
    endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
  }));

  const vertexList = vertexModels.map((model) => ({
    provider: "vertex",
    model,
    endpoint: `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`
  }));

  // Ưu tiên generativelanguage.googleapis.com trước (hỗ trợ cả AIza lẫn AQ. key nhanh gọn), sau đó mới fallback sang aiplatform
  return isVertexExpressKey(apiKey)
    ? [...aiStudioList, ...vertexList]
    : [...aiStudioList];
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned = [];
  for (const item of rawHistory.slice(-8)) {
    if (!item || typeof item.text !== "string") continue;
    const text = item.text.trim().slice(0, 1500);
    if (!text) continue;
    const role = item.role === "model" || item.role === "ai" ? "model" : "user";
    // Gemini yêu cầu luân phiên user / model và bắt đầu bằng user
    if (cleaned.length === 0 && role !== "user") continue;
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts[0].text += `\n${text}`;
    } else {
      cleaned.push({ role, parts: [{ text }] });
    }
  }
  // Đảm bảo lượt cuối trong history là của model để nối tiếp bằng lượt user mới
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === "user") {
    cleaned.pop();
  }
  return cleaned;
}

export function getHealthStatus(env = process.env) {
  const apiKey = (env.GEMINI_API_KEY || "").trim();
  const isConfigured = Boolean(apiKey && apiKey !== "your_google_gemini_api_key_here");
  return {
    ok: true,
    configured: isConfigured,
    provider: "xia-gehihi",
    preferredModel: "XiaPK1 × Gehihi AI"
  };
}

export async function generateBirthdayWish(payload = {}, env = process.env) {
  const apiKey = (env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "your_google_gemini_api_key_here") {
    return {
      status: 503,
      body: {
        ok: false,
        code: "MISSING_API_KEY",
        error: "Chưa cấu hình biến môi trường GEMINI_API_KEY trên server."
      }
    };
  }

  const rawMessage = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!rawMessage) {
    return {
      status: 400,
      body: {
        ok: false,
        code: "EMPTY_MESSAGE",
        error: "Vui lòng nhập nội dung hoặc chọn một gợi ý lời chúc."
      }
    };
  }

  const userMessage = rawMessage.slice(0, 600);
  const historyContents = sanitizeHistory(payload.history);
  const contents = [
    ...historyContents,
    {
      role: "user",
      parts: [{ text: userMessage }]
    }
  ];

  const customModel = (env.GEMINI_MODEL || "").trim();
  const candidates = buildCandidateRequests(apiKey, customModel);

  const startedAt = Date.now();
  let lastErrorDetail = "Không thể kết nối tới Google Gemini API.";
  let lastStatus = 502;
  const disabledProviders = new Set();

  for (const { provider, model, endpoint } of candidates) {
    if (disabledProviders.has(provider)) continue;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        signal: AbortSignal.timeout(9500),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }]
          },
          contents,
          generationConfig: {
            temperature: 0.88,
            topP: 0.95,
            maxOutputTokens: 1536
          }
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        lastStatus = response.status;
        lastErrorDetail = data?.error?.message || `Gemini HTTP ${response.status}`;

        // Nếu toàn bộ nhánh API đó chưa bật trên GCP project hoặc sai loại key, bỏ qua các model còn lại cùng nhánh
        if (
          response.status === 403 &&
          /has not been used in project|is disabled|API keys are not supported/i.test(lastErrorDetail)
        ) {
          disabledProviders.add(provider);
          continue;
        }
        if (response.status === 400 && /API key not valid/i.test(lastErrorDetail)) {
          disabledProviders.add(provider);
          continue;
        }

        // Thử tiếp model dự phòng khi gặp quá tải tạm thời (503/429) hoặc model không khớp (404/400/403)
        if ([400, 403, 404, 429, 503].includes(response.status)) {
          continue;
        }
        break;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const rawReply = parts
        .filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join("")
        .trim();

      if (!rawReply) {
        lastErrorDetail = "Gehihi AI trả về phản hồi rỗng.";
        continue;
      }

      const replyText = rawReply.replace(/\bGemini\b/gi, "Gehihi");

      // Đã thành công trên aistudio thì không cần thử sang vertex và ngược lại
      const latencyMs = Date.now() - startedAt;
      return {
        status: 200,
        body: {
          ok: true,
          reply: replyText,
          model: "XiaPK1 × Gehihi AI",
          latencyMs
        }
      };
    } catch (err) {
      lastErrorDetail = err?.name === "TimeoutError"
        ? `Model ${model} phản hồi quá thời gian chờ, đang chuyển sang model dự phòng.`
        : (err?.message || "Lỗi mạng khi gọi Gemini API.");
      continue;
    }
  }

  return {
    status: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502,
    body: {
      ok: false,
      code: "UPSTREAM_AI_ERROR",
      error: lastErrorDetail
    }
  };
}
