import {
  onRequestDelete,
  onRequestGet,
  onRequestOptions,
  onRequestPost,
} from "./functions/api/leaderboard";

type LeaderboardEnv = Parameters<typeof onRequestGet>[0]["env"];

interface WorkerEnv extends LeaderboardEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/leaderboard") {
      if (request.method === "OPTIONS") return onRequestOptions();
      if (request.method === "GET") return onRequestGet({ request, env });
      if (request.method === "POST") return onRequestPost({ request, env });
      if (request.method === "DELETE") return onRequestDelete({ request, env });
      return new Response("Method Not Allowed", { status: 405 });
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
