const jobs = JSON.parse(process.env.REQUIRED_JOBS ?? "{}");
const requiredJobs = ["quality", "components", "browser", "security"];

if (
  !requiredJobs.every((name) => jobs[name]?.result === "success") ||
  !Object.values(jobs).every((job) => job?.result === "success")
) {
  console.error("Há etapas obrigatórias sem sucesso.");
  process.exit(1);
}

console.log("Todas as etapas obrigatórias concluídas com sucesso.");
