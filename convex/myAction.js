import { ConvexVectorStore } from "@langchain/community/vectorstores/convex";
import { action } from "./_generated/server.js";
import { v } from "convex/values";
import { Embeddings } from "@langchain/core/embeddings";

// ── Custom embeddings class that calls Gemini REST API directly ───────────────
// Bypasses @langchain/google-genai SDK which has broken URL construction for
// embedding models in v0.2.x. Uses fetch directly to hit v1beta endpoint.
class GeminiEmbeddings extends Embeddings {
  constructor(apiKey) {
    super({});
    this.apiKey = apiKey;
    this.model = "gemini-embedding-001";
  }

  async _embed(text, attempt = 0) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:embedContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": this.apiKey,
      },
      body: JSON.stringify({
        model: `models/${this.model}`,
        content: { parts: [{ text }] },
        outputDimensionality: 768,
      }),
    });
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      return this._embed(text, attempt + 1);
    }
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Gemini embedding failed [${res.status}]: ${err}`);
    }
    const json = await res.json();
    return json.embedding.values;
  }

  async embedQuery(text) {
    return this._embed(text);
  }

  async embedDocuments(texts) {
    const results = [];
    const BATCH = 5;
    for (let i = 0; i < texts.length; i += BATCH) {
      const batch = await Promise.all(
        texts.slice(i, i + BATCH).map((t) => this._embed(t))
      );
      results.push(...batch);
    }
    return results;
  }
}

// Shared factory
function makeEmbeddings() {
  const apiKey =
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "No Gemini API key found. Set GOOGLE_API_KEY in Convex environment variables."
    );
  }

  return new GeminiEmbeddings(apiKey);
}

// ── INGEST ────────────────────────────────────────────────────────────────────
// splitText  = plain text chunks (used to build the search vectors)
// storedText = OPTIONAL encrypted version of the same chunks (privacy mode).
//              When given, the encrypted text is what gets stored, while the
//              vectors are still built from the plain text so AI search works.
export const ingest = action({
  args: {
    splitText: v.any(),
    storedText: v.optional(v.any()),
    fileId: v.string(),
  },
  handler: async (ctx, args) => {
    const embeddings = makeEmbeddings();

    if (args.storedText && args.storedText.length === args.splitText.length) {
      const vectors = await embeddings.embedDocuments(args.splitText);
      const docs = args.storedText.map((text) => ({
        pageContent: text,
        metadata: { fileId: args.fileId },
      }));
      const vectorStore = new ConvexVectorStore(embeddings, { ctx });
      await vectorStore.addVectors(vectors, docs);
    } else {
      await ConvexVectorStore.fromTexts(
        args.splitText,
        { fileId: args.fileId },
        embeddings,
        { ctx }
      );
    }
    return "Completed..";
  },
});

// ── SEARCH ────────────────────────────────────────────────────────────────────
export const search = action({
  args: {
    query: v.string(),
    fileId: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return JSON.stringify([]);

    const vectorStore = new ConvexVectorStore(makeEmbeddings(), { ctx });

    // Fetch more candidates, then keep the best matches for THIS file
    const results = (await vectorStore.similaritySearch(args.query, 50))
      .filter((q) => q.metadata.fileId == args.fileId)
      .slice(0, 3);

    return JSON.stringify(results);
  },
});