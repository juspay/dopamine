import "dotenv/config";
import { drainProgress } from "./progress.js";
import { redactSecrets } from "./redact.js";
import { parseReportWeek, reportText, weeklyReport } from "./report.js";
import { loadDecisions, loadLedger, loadProposals } from "./store.js";

// Read only: it loads the state files and prints. It never writes.
async function main(): Promise<void> {
  const week = parseReportWeek(process.argv.slice(2), new Date());
  const [proposals, decisions, ledger, progress] = await Promise.all([
    loadProposals(),
    loadDecisions(),
    loadLedger(),
    drainProgress(),
  ]);
  console.log(reportText(week, weeklyReport({ proposals, decisions, ledger, weekKey: week, backlog: progress.repos })));
}

main().catch((e) => {
  console.error(redactSecrets(e instanceof Error ? e.message : String(e)));
  process.exit(1);
});
