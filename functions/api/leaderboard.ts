interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    last_row_id?: number;
    changes?: number;
    duration?: number;
  };
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
}

interface PagesFunctionContext {
  request: Request;
  env: Env;
}

interface LeaderboardRow {
  id: number;
  name: string;
  score: number;
  total: number;
  time_seconds: number;
  created_at: string;
}

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      ...CORS_HEADERS,
    },
  });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

/**
 * GET /api/leaderboard
 * Returns Top 50 players sorted by highest score DESC, fastest time_seconds ASC, earliest id ASC.
 */
export async function onRequestGet(
  context: PagesFunctionContext
): Promise<Response> {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse(
      {
        error: "D1 database binding (DB) is not configured.",
        entries: [],
      },
      500
    );
  }

  try {
    const result = await db
      .prepare(
        `SELECT id, name, score, total, time_seconds, created_at
         FROM leaderboard
         ORDER BY score DESC, time_seconds ASC, id ASC
         LIMIT 50`
      )
      .all<LeaderboardRow>();

    return jsonResponse({
      entries: result.results ?? [],
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query leaderboard.";
    return jsonResponse({ error: message, entries: [] }, 500);
  }
}

/**
 * POST /api/leaderboard
 * Body: { name: string, score: number, total: number, time_seconds: number }
 */
export async function onRequestPost(
  context: PagesFunctionContext
): Promise<Response> {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse(
      { error: "D1 database binding (DB) is not configured." },
      500
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await context.request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const name = rawName.replace(/\s+/g, " ").slice(0, 60);
  const total = Number.isInteger(body.total) ? Number(body.total) : 15;
  const score = Number(body.score);
  const timeSeconds = Number(body.time_seconds);

  if (!name) {
    return jsonResponse({ error: "Player name is required." }, 400);
  }
  if (!Number.isInteger(total) || total < 1 || total > 100) {
    return jsonResponse({ error: "Invalid total question count." }, 400);
  }
  if (!Number.isInteger(score) || score < 0 || score > total) {
    return jsonResponse({ error: "Invalid score value." }, 400);
  }
  if (
    !Number.isInteger(timeSeconds) ||
    timeSeconds < 1 ||
    timeSeconds > 86400
  ) {
    return jsonResponse({ error: "Invalid time_seconds value." }, 400);
  }

  try {
    const insertResult = await db
      .prepare(
        `INSERT INTO leaderboard (name, score, total, time_seconds)
         VALUES (?, ?, ?, ?)`
      )
      .bind(name, score, total, timeSeconds)
      .run();

    const insertedId = insertResult.meta?.last_row_id;
    let entry: LeaderboardRow | null = null;

    if (typeof insertedId === "number") {
      entry = await db
        .prepare(
          `SELECT id, name, score, total, time_seconds, created_at
           FROM leaderboard
           WHERE id = ?`
        )
        .bind(insertedId)
        .first<LeaderboardRow>();
    }

    return jsonResponse(
      {
        success: true,
        entry: entry ?? {
          id: insertedId ?? 0,
          name,
          score,
          total,
          time_seconds: timeSeconds,
          created_at: new Date().toISOString(),
        },
      },
      201
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save score.";
    return jsonResponse({ error: message }, 500);
  }
}
