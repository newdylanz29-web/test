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
  ADMIN_KEY?: string;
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
  is_demo: number;
  created_at: string;
}

const DEFAULT_ADMIN_KEY = "Duylam@123";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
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

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isAdminAuthorized(request: Request, env: Env): boolean {
  const expected = (env.ADMIN_KEY ?? DEFAULT_ADMIN_KEY).trim();
  const provided = (request.headers.get("X-Admin-Key") ?? "").trim();
  if (!expected || !provided) return false;
  return timingSafeEqual(provided, expected);
}

async function ensureIsDemoColumn(db: D1Database): Promise<void> {
  try {
    await db
      .prepare("ALTER TABLE leaderboard ADD COLUMN is_demo INTEGER DEFAULT 0")
      .run();
  } catch {
    // Column already exists on table — safe to ignore
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

/**
 * GET /api/leaderboard
 * - With `?verify_admin=1`: verifies the `X-Admin-Key` header for TV BTC controls.
 * - Default: returns Top 50 players sorted by highest score DESC, fastest time_seconds ASC,
 *   earliest id ASC, plus `total_count` of all recorded runs.
 */
export async function onRequestGet(
  context: PagesFunctionContext
): Promise<Response> {
  const url = new URL(context.request.url);
  if (url.searchParams.get("verify_admin") === "1") {
    if (!isAdminAuthorized(context.request, context.env)) {
      return jsonResponse(
        { authorized: false, error: "Sai mật khẩu quản trị BTC." },
        401
      );
    }
    return jsonResponse({ authorized: true }, 200);
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse(
      {
        error: "D1 database binding (DB) is not configured.",
        entries: [],
        total_count: 0,
      },
      500
    );
  }

  try {
    await ensureIsDemoColumn(db);

    const [topResult, countRow] = await Promise.all([
      db
        .prepare(
          `SELECT id, name, score, total, time_seconds, COALESCE(is_demo, 0) AS is_demo, created_at
           FROM leaderboard
           ORDER BY score DESC, time_seconds ASC, id ASC
           LIMIT 50`
        )
        .all<LeaderboardRow>(),
      db
        .prepare(`SELECT COUNT(*) AS count FROM leaderboard`)
        .first<{ count: number }>(),
    ]);

    const entries = topResult.results ?? [];
    const totalCount =
      typeof countRow?.count === "number" ? countRow.count : entries.length;

    return jsonResponse({
      entries,
      total_count: totalCount,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query leaderboard.";
    return jsonResponse({ error: message, entries: [], total_count: 0 }, 500);
  }
}

/**
 * POST /api/leaderboard
 * Body: { name: string, score: number, total: number, time_seconds: number, is_demo?: number | boolean }
 * - Demo submissions (`is_demo: 1`) require valid `X-Admin-Key`.
 * - Real player submissions (`is_demo: 0`) remain open with no login required.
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
  const wantsDemo = body.is_demo === 1 || body.is_demo === true;

  if (wantsDemo && !isAdminAuthorized(context.request, context.env)) {
    return jsonResponse(
      { error: "Cần xác thực mật khẩu BTC để thêm người chơi mẫu." },
      401
    );
  }

  const isDemo = wantsDemo ? 1 : 0;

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
    await ensureIsDemoColumn(db);

    const insertResult = await db
      .prepare(
        `INSERT INTO leaderboard (name, score, total, time_seconds, is_demo)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(name, score, total, timeSeconds, isDemo)
      .run();

    const insertedId = insertResult.meta?.last_row_id;
    let entry: LeaderboardRow | null = null;

    if (typeof insertedId === "number") {
      entry = await db
        .prepare(
          `SELECT id, name, score, total, time_seconds, COALESCE(is_demo, 0) AS is_demo, created_at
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
          is_demo: isDemo,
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

/**
 * DELETE /api/leaderboard?demo=1
 * Requires valid `X-Admin-Key`. Deletes ONLY demo records (`is_demo = 1`),
 * preserving 100% of real player scores.
 */
export async function onRequestDelete(
  context: PagesFunctionContext
): Promise<Response> {
  if (!isAdminAuthorized(context.request, context.env)) {
    return jsonResponse(
      { error: "Cần xác thực mật khẩu BTC để xóa dữ liệu mẫu." },
      401
    );
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse(
      { error: "D1 database binding (DB) is not configured." },
      500
    );
  }

  const url = new URL(context.request.url);
  if (url.searchParams.get("demo") !== "1") {
    return jsonResponse(
      { error: "Only demo data deletion (?demo=1) is permitted." },
      400
    );
  }

  try {
    await ensureIsDemoColumn(db);

    const deleteResult = await db
      .prepare(`DELETE FROM leaderboard WHERE is_demo = 1`)
      .run();

    return jsonResponse({
      success: true,
      deleted: deleteResult.meta?.changes ?? 0,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to clear demo entries.";
    return jsonResponse({ error: message }, 500);
  }
}
