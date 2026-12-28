/**
 * A tournament that is marked upcoming but whose start time has passed is running,
 * so it is shown as live. Completed and cancelled stay as they are.
 */
export function effectiveTournamentStatus(tournament) {
  const status = tournament?.status || "upcoming";
  if (status !== "upcoming") return status;
  const start = tournament?.start_time ? new Date(tournament.start_time).getTime() : 0;
  return start && start <= Date.now() ? "live" : "upcoming";
}