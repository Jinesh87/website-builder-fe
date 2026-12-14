import type { ChatWidgetAppearance } from "../features/chat-widget/chat-widget.js";
import { env } from "../config/env.ts";
import { request } from "./http.ts";

export type ChatbotTone = "friendly" | "professional" | "casual";
export type ChatbotFaq = { question: string; answer: string };

export type ChatbotSettings = {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  instructions: string;
  tone: ChatbotTone;
  language: string;
  extraKnowledge: string;
  faqs: ChatbotFaq[];
  appearance: ChatWidgetAppearance;
  hiddenOnSlugs: string[];
  dailyMessageLimit: number;
};

export type ChatbotOverview = {
  settings: ChatbotSettings;
  published: boolean;
  pages: { name: string; slug: string }[];
  knowledge: {
    status: "IDLE" | "SYNCING" | "READY" | "FAILED";
    error: string | null;
    syncedAt: string | null;
    upToDate: boolean;
    chunks: number;
    pagesLearned: number;
  };
  usage: { today: number; limit: number };
  /** The company's connects; `enough` is false when AI is blocked (chat paused, knowledge can't update). */
  /** `ownKey`: AI runs on the company's own OpenAI key, so no connects are used. */
  /** `ownKeyAvailable`: Super Admin lets the company use its own key, so the tab links to the key settings. */
  connects: { balance: number; minimum: number; enough: boolean; ownKey: boolean; ownKeyAvailable: boolean };
  /** Why visitors can't chat right now (or get poorer answers); empty when the chatbot works. */
  problems: ChatbotProblem[];
};

export type ChatbotProblemCode = "NO_CONNECTS" | "OWN_KEY_FAILED" | "DAILY_LIMIT" | "KNOWLEDGE_FAILED";
export type ChatbotProblem = { code: ChatbotProblemCode; message: string };
/** Dashboard: a live chatbot that has problems. */
export type WebsiteChatbotProblems = { websiteId: string; websiteName: string; problems: ChatbotProblem[] };

/** Live chatbots of the signed-in company's websites that can't reply (for the dashboard warning). */
export const chatbotProblemsApi = {
  list: () => request<{ items: WebsiteChatbotProblems[] }>("/chatbot/problems").then((data) => data.items),
};

export type ChatbotSessionSummary = {
  id: string;
  pageUrl: string | null;
  messageCount: number;
  isTest: boolean;
  firstMessage: string;
  lastMessageAt: string;
  createdAt: string;
};

export type ChatbotTranscriptMessage = { role: "user" | "assistant"; content: string; createdAt: string };

export const CHATBOT_LIMITS = { suggestions: 4, faqs: 50, extraKnowledgeChars: 20_000, dailyMin: 10, dailyMax: 10_000 } as const;

export function chatbotApi(websiteId: string) {
  const base = `/websites/${websiteId}/chatbot`;
  return {
    get: () => request<ChatbotOverview>(base),
    update: (input: Partial<ChatbotSettings>) => request<ChatbotOverview>(base, { method: "PUT", body: input }),
    rebuild: () => request<ChatbotOverview>(`${base}/knowledge/rebuild`, { method: "POST" }),
    conversations: (before?: string) =>
      request<{ items: ChatbotSessionSummary[]; nextCursor: string | null }>(
        before ? `${base}/conversations?before=${encodeURIComponent(before)}` : `${base}/conversations`,
      ),
    transcript: (sessionId: string) =>
      request<{ messages: ChatbotTranscriptMessage[] }>(`${base}/conversations/${sessionId}`).then((data) => data.messages),
    /** Full URLs the preview widget posts to for the owner's test chat (cookie auth). */
    testUrls: () => ({
      messageUrl: `${env.apiUrl}${base}/test/message`,
      historyUrl: `${env.apiUrl}${base}/test/history`,
      voiceUrl: `${env.apiUrl}${base}/test/voice`,
    }),
  };
}
