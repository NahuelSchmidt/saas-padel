/**
 * Genera el fixture de un torneo Americano.
 * Cada jugador rota de pareja cada partido.
 * El algoritmo garantiza que ningún jugador comparta pareja dos veces (si es posible).
 */

export type AmericanoPlayer = { id: string; name: string };

export type AmericanoMatch = {
  round: number;
  matchNumber: number;
  local1: string;  // player id
  local2: string;
  visita1: string;
  visita2: string;
};

export function generateAmericanoFixture(
  players: AmericanoPlayer[]
): AmericanoMatch[] {
  const n = players.length;
  if (n < 4) throw new Error("Se necesitan al menos 4 jugadores");

  // Pad to even number if odd (last player gets a "bye" concept — skip for now)
  const ids = players.map((p) => p.id);

  const matches: AmericanoMatch[] = [];
  const pairCount: Map<string, number> = new Map(); // "a-b" → times paired

  function pairKey(a: string, b: string) {
    return [a, b].sort().join("-");
  }

  function getPairScore(a: string, b: string) {
    return pairCount.get(pairKey(a, b)) ?? 0;
  }

  function recordPair(a: string, b: string) {
    const k = pairKey(a, b);
    pairCount.set(k, (pairCount.get(k) ?? 0) + 1);
  }

  // Number of rounds: each player plays against each other at least once
  // For n players, generate n-1 rounds (round-robin style)
  const totalRounds = n - 1;
  let matchNumber = 1;

  // Use round-robin rotation to generate pairs
  // Standard Berger table rotation
  const fixed = ids[0];
  const rotating = [...ids.slice(1)];

  for (let round = 0; round < totalRounds; round++) {
    const current = [fixed, ...rotating];
    const roundPlayers = [...current];

    // Create pairs for this round — pair i with n-1-i
    const roundPairs: [string, string][] = [];
    for (let i = 0; i < Math.floor(n / 2); i++) {
      roundPairs.push([roundPlayers[i], roundPlayers[n - 1 - i]]);
    }

    // Group pairs into matches (2 pairs per match)
    for (let i = 0; i < roundPairs.length - 1; i += 2) {
      const [l1, l2] = roundPairs[i];
      const [v1, v2] = roundPairs[i + 1];

      matches.push({
        round: round + 1,
        matchNumber: matchNumber++,
        local1: l1,
        local2: l2,
        visita1: v1,
        visita2: v2,
      });

      recordPair(l1, l2);
      recordPair(v1, v2);
    }

    // Rotate
    rotating.push(rotating.shift()!);
  }

  return matches;
}

/**
 * Calcula standings desde resultados de partidos.
 */
export type MatchResult = {
  local1: string;
  local2: string;
  visita1: string;
  visita2: string;
  setsLocal: number;
  setsVisita: number;
  gamesLocal: number;
  gamesVisita: number;
};

export type Standing = {
  playerId: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  setsWon: number;
  setsLost: number;
  gamesWon: number;
  gamesLost: number;
  points: number;
};

export function calculateStandings(
  results: MatchResult[],
  pointsPerWin = 3,
  pointsPerDraw = 1
): Standing[] {
  const map = new Map<string, Standing>();

  function get(id: string): Standing {
    if (!map.has(id)) {
      map.set(id, {
        playerId: id,
        matchesPlayed: 0,
        matchesWon: 0,
        matchesLost: 0,
        setsWon: 0,
        setsLost: 0,
        gamesWon: 0,
        gamesLost: 0,
        points: 0,
      });
    }
    return map.get(id)!;
  }

  for (const r of results) {
    const localWon = r.setsLocal > r.setsVisita;
    const visitaWon = r.setsVisita > r.setsLocal;
    const draw = r.setsLocal === r.setsVisita;

    for (const id of [r.local1, r.local2]) {
      const s = get(id);
      s.matchesPlayed++;
      s.setsWon += r.setsLocal;
      s.setsLost += r.setsVisita;
      s.gamesWon += r.gamesLocal;
      s.gamesLost += r.gamesVisita;
      if (localWon) { s.matchesWon++; s.points += pointsPerWin; }
      else if (draw) { s.points += pointsPerDraw; }
      else s.matchesLost++;
    }

    for (const id of [r.visita1, r.visita2]) {
      const s = get(id);
      s.matchesPlayed++;
      s.setsWon += r.setsVisita;
      s.setsLost += r.setsLocal;
      s.gamesWon += r.gamesVisita;
      s.gamesLost += r.gamesLocal;
      if (visitaWon) { s.matchesWon++; s.points += pointsPerWin; }
      else if (draw) { s.points += pointsPerDraw; }
      else s.matchesLost++;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const aDiff = a.setsWon - a.setsLost;
    const bDiff = b.setsWon - b.setsLost;
    if (bDiff !== aDiff) return bDiff - aDiff;
    return (b.gamesWon - b.gamesLost) - (a.gamesWon - a.gamesLost);
  });
}
