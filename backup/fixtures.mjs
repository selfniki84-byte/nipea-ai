import { trusted } from '../monitor/snapshot.ts';

export function feed(score = trusted[0].score) {
  return Response.json({ rounds: trusted.map((r, i) => ({
    drawNumber: r.round, drawDate: r.date, drawName: r.category, drawCRS: i ? r.score : score,
    drawSize: r.invitations, drawCutOff: r.tie,
  })) }, { headers: { etag: '"fixture"' } });
}

export function history(now, runs = [], total = runs.length) {
  return Response.json({ total_count: total, workflow_runs: runs },
    { headers: { date: new Date(now).toUTCString() } });
}
