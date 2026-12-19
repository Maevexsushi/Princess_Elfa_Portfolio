const universeId = 10775538928;

export async function GET() {
  try {
    const response = await fetch(
      `https://games.roblox.com/v1/games?universeIds=${universeId}`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (response.ok) {
      const game = (await response.json())?.data?.[0];
      if (game?.id === universeId && Number.isSafeInteger(game.visits) && game.visits >= 0) {
        return Response.json(
          { visits: game.visits },
          { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } },
        );
      }
    }
  } catch {
    // Treat a timeout or invalid upstream response as temporarily unavailable.
  }
  return Response.json(
    { visits: null },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}
