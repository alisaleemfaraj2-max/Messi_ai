export async function onRequestPost(context) {
  try {
    const apiKey = (
      context.env.GEMINI_API_KEY ||
      context.env.GEMINI_API_KEY1 ||
      context.env.GOOGLE_API_KEY ||
      ""
    ).trim();

    if (!apiKey) {
      return jsonResponse(
        { error: "مفتاح GEMINI_API_KEY غير مضاف في إعدادات Cloudflare Pages." },
        500
      );
    }

    const body = await context.request.json();
    const rawText = (body.text || "").trim();
    const mode = body.mode || "summary";
    const instructions = (body.instructions || "").trim();

    if (!rawText) {
      return jsonResponse({ error: "المحتوى النصي فارغ." }, 400);
    }

    const maxChars = 120000;
    const clippedText = rawText.length > maxChars ? rawText.slice(0, maxChars) : rawText;

    const modePrompts = {
      summary: "قم بتلخيص المادة الدراسية التالية باللغة العربية بأسلوب واضح ومنظم مع عناوين ونقاط رئيسية تسهل المراجعة والحفظ:",
      solve: "قم بحل الأسئلة أو التمارين التالية بدقة مع شرح خطوات الحل بوضوح باللغة العربية:",
      report: "اكتب تقريراً أكاديمياً منظماً وشاملاً باللغة العربية استناداً إلى المادة التالية (مقدمة، محاور رئيسية، وخاتمة):"
    };

    const baseInstruction = modePrompts[mode] || modePrompts.summary;
    const extra = instructions ? `\nتعليمات إضافية من المستخدم: ${instructions}` : "";
    const prompt = `${baseInstruction}${extra}\n\n--- المحتوى ---\n${clippedText}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.4
        }
      })
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      const apiMsg = data?.error?.message || "فشل الاتصال بخدمة Gemini API";
      return jsonResponse({ error: `خطأ من Gemini: ${apiMsg}` }, geminiRes.status);
    }

    const outputText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    if (!outputText) {
      return jsonResponse({ error: "لم يُرجع النموذج أي نص. جرّب تقليل حجم النص أو إعادة المحاولة." }, 502);
    }

    return jsonResponse({ result: outputText }, 200);
  } catch (err) {
    return jsonResponse(
      { error: `خطأ داخلي في الخادم: ${err?.message || "خطأ غير متوقع"}` },
      500
    );
  }
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
