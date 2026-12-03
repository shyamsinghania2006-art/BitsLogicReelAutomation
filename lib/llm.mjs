// The "brain" for every agent: Claude Code in headless mode (uses your Claude login, no API key).
// ask()  -> lean text/JSON call (no tools, tiny system prompt, ~1 cent)
// work() -> full agent call with tools in a working folder (video agent, fact check)
import { spawn } from "node:child_process";
import { cfg } from "./store.mjs";
import { ask as askCloud, work as workCloud } from "./llm-cloud.mjs";

const USE_CLOUD = process.env.CLOUD_MODE === 'true';

export async function ask(prompt, options = {}) {
  if (USE_CLOUD) return await askCloud(prompt, options);
  const args = ["-p", "--output-format", "json", "--model", options.model || cfg().models.text, "--strict-mcp-config", "--no-session-persistence",
    "--system-prompt", q(options.system || "You are a sharp short-form video strategist. Be concrete."), "--tools", q(options.tools || "")];
  if (options.mcpConfig) args.push("--mcp-config", q(options.mcpConfig));
  const allowed = [options.tools, options.allow].filter(Boolean).join(",");
  if (allowed) args.push("--allowedTools", q(allowed));
  if (options.schema) args.push("--json-schema", q(JSON.stringify(options.schema)));
  const j = await run(args, prompt, options.cwd);
  log(j);
  return options.schema ? j.structured_output : j.result;
}

export async function work(prompt, options = {}) {
  if (USE_CLOUD) return await workCloud(prompt, options);
  const args = ["-p", "--output-format", "json", "--model", options.model || cfg().models.video, "--strict-mcp-config",
    "--permission-mode", "acceptEdits", "--allowedTools", q(options.tools || "")];
  for (const d of options.addDirs || []) args.push("--add-dir", q(d));
  const j = await run(args, prompt, options.cwd);
  log(j);
  return j.result;
}

function run(args, input, cwd) {
  return new Promise((resolve, reject) => {
    const p = spawn("claude", args, { cwd, shell: true, windowsHide: true });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => {
      try {
        const j = JSON.parse(out);
        if (j.is_error) return reject(new Error(j.result || "claude error"));
        resolve(j);
      } catch {
        reject(new Error(`claude exited ${code}: ${(err || out).slice(0, 800)}`));
      }
    });
    p.stdin.end(input);
  });
}

const q = (s) => `"${String(s).replace(/[\r\n]+/g, " ").replace(/%/g, " percent").replace(/"/g, '\\"')}"`; // shell:true on Windows needs quoting

let spent = 0;
function log(j) {
  spent += j.total_cost_usd || 0;
  if (process.env.AGENT_DEBUG) console.log(`   [claude] $${(j.total_cost_usd || 0).toFixed(3)} (run total $${spent.toFixed(2)})`);
}
export const costSoFar = () => spent;