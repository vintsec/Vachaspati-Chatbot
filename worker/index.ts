/**
 * Cloudflare Worker: worker/index.ts
 * Handles /api/chat routing through Cloudflare AI Gateway with proper CF_API_TOKEN headers,
 * secure server-side error handling, Sanskrit normalization, reply sanitization, and asset serving.
 */

import { normalizeSanskritText } from "../src/utils/sanskrit";
import { cleanAssistantReply } from "../src/utils/replySanitizer";
import { DEFAULT_WEB_SOURCES, PRINCIPLES_GUIDE, WebSource } from "../src/utils/ramayanaData";

export interface Env {
  CF_ACCOUNT_ID?: string;
  CF_GATEWAY_ID?: string;
  CF_API_TOKEN?: string;
  CF_AIG_TOKEN?: string;
  MODEL_ALIAS?: string;
  GEMINI_API_KEY?: string;
  PROVIDER_API_KEY?: string;
  AI?: any;
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
    const url = new URL(request.url);

    // Handle API endpoint /api/chat
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = (await request.json()) as any;
        const { prompt, bookFilter = "ALL", responseStyle = "structured", customSources = [] } = body || {};

        if (!prompt || typeof prompt !== "string") {
          return new Response(JSON.stringify({ error: "Missing prompt parameter" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        // 1. Normalize query and retrieve relevant passages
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
            if (normContent.includes(kw)) matchScore += 1;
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
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 3500);
              const r = await fetch(src.url, {
                signal: controller.signal,
                headers: { "User-Agent": "Vachaspati-Ramayana-Guide/1.0" },
              });
              clearTimeout(timeoutId);
              if (r.ok) {
                const htmlOrText = await r.text();
                passageText = htmlOrText.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").slice(0, 3000);
                fetchNote = "Successfully fetched live from web source.";
              } else {
                fetchNote = `Live fetch returned status ${r.status}. Used curated fallback text.`;
              }
            }
          } catch (err: any) {
            fetchNote = `Live fetch failed (${err.message || "timeout"}). Used verified local corpus.`;
          }

          retrievedPassages.push(`Source: [${src.title}] (${src.url})\nBook: ${src.book}\nPassage: ${passageText}`);
          sourceMetadata.push({ title: src.title, url: src.url, book: src.book, fetchNote });
        }

        // Crisis Interceptor
        const crisisKeywords = ["suicide", "kill myself", "end my life", "hopeless", "abuse", "harm", "depressed", "worthless", "die"];
        const isCrisis = crisisKeywords.some((kw) => normalizedQuery.includes(kw));

        if (isCrisis) {
          const crisisText = `I hear the heavy burden and distress in your words, and I want you to know that you do not have to carry this alone. Please pause and reach out for compassionate support right now:\n\n` +
            `• **India Support:** Tele-MANAS (14416 or 1800-891-4416), Kiran (1800-599-0019), Vandrevala Foundation (+91 9999 666 555).\n` +
            `• **International Support:** Local emergency services or findahelpline.com.\n\n` +
            `Life is precious, and even in the darkest forest of trials, dawn always follows the deepest night. Please connect with caring professionals who can walk with you through this moment.`;
          
          return new Response(JSON.stringify({ text: cleanAssistantReply(crisisText), sources: sourceMetadata }), {
            headers: {
              "Content-Type": "application/json",
              "X-Vachaspati-Sources": JSON.stringify(sourceMetadata),
            },
          });
        }

        // System prompt & grounding hygiene (strict anti-meta rules)
        const principlesSummary = PRINCIPLES_GUIDE.map((p) => `- ${p.title} (${p.sanskritTerm}): ${p.description} Example: ${p.ramayanaExample} [${p.cantoRef}]`).join("\n");

        const systemPrompt = `You are Vachaspati, a compassionate, wise, and well-versed guide rooted in Valmiki's Rámáyan (Ralph T. H. Griffith's translation, Project Gutenberg #24869) and the Principles Guide routing framework.

PRINCIPLES GUIDE FRAMEWORK:
${principlesSummary}

STRICT ANTI-HALLUCINATION & ANTI-META RULES:
1. Ground your answers strictly in the retrieved web passages and Principles Guide provided below. Never invent episodes, motives, Puranic additions, external web links, or quotes not present in the retrieved text.
2. STRICTLY FORBIDDEN: Any meta-commentary about source text, retrieved chunks, context windows, token limits, truncated or missing verses, AI self-reference ("as an AI", "Note on source text", "truncated in the present retrieved excerpts"), or unrequested disclaimers.
3. Answer only what is directly relevant to the user's question. If a specific poetic line or detail is absent from retrieved excerpts, omit apologies or notes and cite only verified [Book, Canto] references.
4. Always cite the specific [Book, Canto] when referencing events (e.g., [Book II, Canto XVIII]).
5. Offer philosophical and cultural guidance only (never licensed medical, psychological, legal, or financial advice).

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

        // 2. Route via Cloudflare AI Gateway using CF_API_TOKEN (with CF_AIG_TOKEN fallback)
        const accountId = env.CF_ACCOUNT_ID || "cdf1d0e3ed63cc0c00ed83f14f1110be";
        const gatewayId = env.CF_GATEWAY_ID || "master-gateway";
        const modelAlias = env.MODEL_ALIAS || "custom/my-auto";
        const aigToken = env.CF_API_TOKEN || env.CF_AIG_TOKEN || env.PROVIDER_API_KEY || env.GEMINI_API_KEY || "";

        const gatewayUrl = `https://gateway.ai.cloudflare.com/v1/${accountId}/${gatewayId}/compat/chat/completions`;

        const payload = {
          model: modelAlias,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          temperature: 0.15,
          stream: true,
        };

        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        if (aigToken && !aigToken.includes("placeholder")) {
          headers["cf-aig-authorization"] = `Bearer ${aigToken}`;
          headers["Authorization"] = `Bearer ${aigToken}`;
        }

        let upstreamRes = await fetch(gatewayUrl, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

        if (!upstreamRes.ok && env.GEMINI_API_KEY) {
          const directGeminiUrl = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
          upstreamRes = await fetch(directGeminiUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${env.GEMINI_API_KEY}`,
            },
            body: JSON.stringify({
              model: "gemini-3.5-flash-lite",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: prompt },
              ],
              temperature: 0.15,
              stream: true,
            }),
          });
        }

        if (!upstreamRes.ok) {
          const errText = await upstreamRes.text();
          console.error(`AI Gateway / Upstream error (${upstreamRes.status})`);
          return new Response(
            JSON.stringify({
              error: "Vachaspati is currently unable to reach the AI gateway. Please verify your Cloudflare API token or try again shortly.",
            }),
            {
              status: 502,
              headers: { "Content-Type": "application/json" },
            }
          );
        }

        // Pass through SSE stream with X-Vachaspati-Sources header
        const resHeaders = new Headers(upstreamRes.headers);
        resHeaders.set("X-Vachaspati-Sources", JSON.stringify(sourceMetadata));
        resHeaders.set("Content-Type", "text/event-stream");

        return new Response(upstreamRes.body, {
          status: 200,
          headers: resHeaders,
        });

      } catch (err: any) {
        console.error("Worker /api/chat exception:", err);
        return new Response(
          JSON.stringify({
            error: "An unexpected error occurred while communicating with Vachaspati. Please try again.",
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    }

    // Default asset fallback
    return env.ASSETS.fetch(request);
  },
};
