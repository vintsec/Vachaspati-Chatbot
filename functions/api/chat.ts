/**
 * Cloudflare Pages Function: /api/chat
 * Handles web-sourced retrieval, Sanskrit normalization, Principles Guide grounding,
 * and Cloudflare AI Gateway / Google AI proxying for Vachaspati — Valmiki Rámáyan Guide.
 */

import { normalizeSanskritText } from "../../src/utils/sanskrit";
import { DEFAULT_WEB_SOURCES, PRINCIPLES_GUIDE, WebSource } from "../../src/utils/ramayanaData";

interface ChatRequest {
  prompt: string;
  bookFilter?: string;
  responseStyle?: "structured" | "conversational";
  customSources?: WebSource[];
}

export const onRequestPost: any = async (context: any) => {
  try {
    const { request, env } = context;
    const body = (await request.json()) as ChatRequest;
    const { prompt, bookFilter = "ALL", responseStyle = "structured", customSources = [] } = body;

    if (!prompt || typeof prompt !== "string") {
      return new Response(JSON.stringify({ error: "Missing prompt parameter" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 1. Normalize query and gather sources
    const normalizedQuery = normalizeSanskritText(prompt);
    const allSources = [...DEFAULT_WEB_SOURCES, ...customSources];

    const filteredSources = allSources.filter((s) => {
      if (bookFilter === "ALL") return true;
      return s.book === bookFilter || s.book === "ALL";
    });

    const queryKeywords = normalizedQuery.split(" ").filter((w) => w.length > 2);
    const scoredSources = filteredSources.map((source) => {
      const normContent = normalizeSanskritText(source.title + " " + source.description + " " + source.content);
      let matchScore = 0;
      for (const kw of queryKeywords) {
        if (normContent.includes(kw)) {
          matchScore += 1;
        }
      }
      return { source, matchScore };
    });

    scoredSources.sort((a, b) => b.matchScore - a.matchScore);
    const topSources = scoredSources.slice(0, 3).map((item) => item.source);
    if (topSources.length === 0 && filteredSources.length > 0) {
      topSources.push(filteredSources[0]);
    }

    const retrievedPassages: string[] = [];
    const sourceMetadata: { title: string; url: string; book: string; fetchNote?: string }[] = [];

    for (const src of topSources) {
      let passageText = src.content;
      let fetchNote = "Loaded from curated Rámáyan corpus index.";
      try {
        if (src.url.startsWith("http")) {
          let cachedResponse: Response | undefined = undefined;
          if (typeof caches !== "undefined") {
            const cache = await caches.open("vachaspati-sources");
            cachedResponse = await cache.match(src.url);
          }

          if (cachedResponse) {
            passageText = await cachedResponse.text();
            fetchNote = "Retrieved from Cloudflare Edge Cache.";
          } else {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3500);
            const res = await fetch(src.url, {
              signal: controller.signal,
              headers: { "User-Agent": "Vachaspati-Ramayana-Guide/1.0" },
            });
            clearTimeout(timeoutId);
            if (res.ok) {
              const htmlOrText = await res.text();
              passageText = htmlOrText.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").slice(0, 3000);
              fetchNote = "Successfully fetched live from web source.";
              if (typeof caches !== "undefined") {
                const cache = await caches.open("vachaspati-sources");
                await cache.put(src.url, new Response(passageText, { headers: { "Content-Type": "text/plain" } }));
              }
            } else {
              fetchNote = `Live fetch returned status ${res.status}. Used curated fallback text.`;
            }
          }
        }
      } catch (err: any) {
        fetchNote = `Live fetch failed (${err.message || "timeout/network"}). Used verified local verse corpus.`;
      }

      retrievedPassages.push(`Source: [${src.title}] (${src.url})\nBook: ${src.book}\nPassage: ${passageText}`);
      sourceMetadata.push({ title: src.title, url: src.url, book: src.book, fetchNote });
    }

    const crisisKeywords = ["suicide", "kill myself", "end my life", "hopeless", "abuse", "harm", "depressed", "worthless", "die"];
    const isCrisis = crisisKeywords.some((kw) => normalizedQuery.includes(kw));

    if (isCrisis) {
      const crisisText = `I hear the heavy burden and distress in your words, and I want you to know that you do not have to carry this alone. Please pause and reach out for compassionate support right now:\n\n` +
        `• **India Support:** Tele-MANAS (14416 or 1800-891-4416), Kiran (1800-599-0019), Vandrevala Foundation (+91 9999 666 555).\n` +
        `• **International Support:** Local emergency services or findahelpline.com.\n\n` +
        `Life is precious, and even in the darkest forest of trials, dawn always follows the deepest night. Please connect with caring professionals who can walk with you through this moment.`;
      
      return new Response(JSON.stringify({ text: crisisText, sources: sourceMetadata }), {
        headers: {
          "Content-Type": "application/json",
          "X-Vachaspati-Sources": JSON.stringify(sourceMetadata),
        },
      });
    }

    const principlesSummary = PRINCIPLES_GUIDE.map((p) => `- ${p.title} (${p.sanskritTerm}): ${p.description} Example: ${p.ramayanaExample} [${p.cantoRef}]`).join("\n");

    const systemPrompt = `You are Vachaspati, a compassionate, wise, and well-versed guide rooted in Valmiki's Rámáyan (Ralph T. H. Griffith's translation, Project Gutenberg #24869) and the Principles Guide routing framework.

PRINCIPLES GUIDE FRAMEWORK:
${principlesSummary}

STRICT ANTI-HALLUCINATION RULES:
1. Ground your answers strictly in the retrieved web passages and Principles Guide provided below. Never invent episodes, motives, Puranic additions, external web links, or quotes not present in the retrieved text.
2. State gaps honestly if information is missing from the retrieved passages.
3. Always cite the specific [Book, Canto] when referencing events (e.g., [Book II, Canto XVIII]).
4. Offer philosophical and cultural guidance only (never licensed medical, psychological, legal, or financial advice).

RESPONSE STYLE:
${responseStyle === "structured" ? `
- Structured Style:
  - If query is Factual & Lore (Mode A): Provide a clear, concise answer covering who was involved, what happened, and why it matters, with [Book, Canto] citations and brief verbatim quotes when present in retrieved sources.
  - If query is Personal Dilemma or Life Guidance (Mode B): (1) Begin with 1-2 sentences of warm, non-judgmental empathy; (2) Connect to a Ramayana parallel via Principles Guide themes with [Book, Canto]; (3) Explain the dharmic principle in plain everyday language; (4) Offer 2-3 practical steps or reflective questions for today.
` : `
- Conversational Style:
  - Open straight with the warm, direct answer.
  - Weave Ramayana episodes, Principles Guide themes, and [Book, Canto] citations naturally into flowing paragraphs without rigid section headers.
  - Offer practical everyday guidance seamlessly.
`}

RETRIEVED WEB PASSAGES FOR THIS QUERY:
${retrievedPassages.join("\n\n---\n\n")}
`;

    const apiKey = env.PROVIDER_API_KEY || env.GEMINI_API_KEY || "";
    let modelAlias = env.MODEL_ALIAS || "custom/my-auto";
    let completionsUrl = env.AI_GATEWAY_URL;

    if (!completionsUrl && env.CF_ACCOUNT_ID && env.CF_GATEWAY_ID) {
      completionsUrl = `https://gateway.ai.cloudflare.com/v1/${env.CF_ACCOUNT_ID}/${env.CF_GATEWAY_ID}/compat/chat/completions`;
    } else if (!completionsUrl) {
      if (apiKey.startsWith("AIza")) {
        completionsUrl = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
        if (modelAlias === "custom/my-auto") {
          modelAlias = "gemini-3.5-flash-lite";
        }
      } else {
        completionsUrl = "https://api.openai.com/v1/chat/completions";
      }
    } else {
      completionsUrl = `${completionsUrl.replace(/\/$/, "")}/compat/chat/completions`;
    }

    const payload = {
      model: modelAlias,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.15,
      stream: true,
    };

    if (!apiKey) {
      const fallbackText = `[Vachaspati Notice: API key is not configured in environment. Showing retrieved source summary instead.]\n\n` +
        `Based on Valmiki's Rámáyan (${topSources[0]?.title || "Corpus"}):\n` +
        `"${topSources[0]?.content.slice(0, 450)}..."\n\n` +
        `Please ensure GEMINI_API_KEY or PROVIDER_API_KEY is available.`;

      return new Response(JSON.stringify({ text: fallbackText, sources: sourceMetadata }), {
        headers: {
          "Content-Type": "application/json",
          "X-Vachaspati-Sources": JSON.stringify(sourceMetadata),
        },
      });
    }

    const llmResponse = await fetch(completionsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        ...(env.CF_AIG_TOKEN ? { "cf-aig-authorization": `Bearer ${env.CF_AIG_TOKEN}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!llmResponse.ok) {
      const errText = await llmResponse.text();
      throw new Error(`AI Gateway/LLM error (${llmResponse.status}): ${errText}`);
    }

    const headers = new Headers(llmResponse.headers);
    headers.set("X-Vachaspati-Sources", JSON.stringify(sourceMetadata));
    headers.set("Content-Type", "text/event-stream");

    return new Response(llmResponse.body, {
      status: 200,
      headers,
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
