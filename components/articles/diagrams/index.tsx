import type { CSSProperties, ReactNode } from "react";

// Theme-aware inline SVG diagrams. Colours come from the site's CSS variables.
const C = {
  line: "hsl(var(--border))",
  text: "hsl(var(--foreground))",
  sub: "hsl(var(--muted-foreground))",
  card: "hsl(var(--card))",
  soft: "hsl(var(--surface))",
  hl: "hsl(var(--primary))",
  hlBg: "hsl(var(--accent))",
};
const font: CSSProperties = { fontFamily: "var(--font-mono, ui-monospace, monospace)" };

function Figure({ title, w, h, animated, children }: { title: string; w: number; h: number; animated?: boolean; children: ReactNode }) {
  return (
    <figure className={animated ? "fig-anim not-prose my-8" : "not-prose my-8"}>
      <div className="mb-3 flex items-start justify-between gap-4">
        <p className="font-semibold">{title}</p>
        {animated && (
          <label className="label flex shrink-0 cursor-pointer items-center gap-2 pt-1 motion-reduce:hidden">
            <input type="checkbox" className="fig-pause accent-primary" aria-label={`Pause animation: ${title}`} />
            Pause
          </label>
        )}
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} className="h-auto w-full min-w-[560px]" style={font}>
          <defs>
            {[["ar", C.sub], ["arh", C.hl]].map(([id, fill]) => (
              <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 10 5 0 10z" fill={fill} />
              </marker>
            ))}
          </defs>
          {children}
        </svg>
      </div>
    </figure>
  );
}

interface BoxProps {
  x: number; y: number; w: number; h: number;
  title: string; sub?: string[]; hl?: boolean; dashed?: boolean; soft?: boolean; left?: boolean;
}
function Box({ x, y, w, h, title, sub = [], hl, dashed, soft, left }: BoxProps) {
  const tx = left ? x + 16 : x + w / 2;
  const anchor = left ? "start" : "middle";
  const n = sub.length + 1;
  // Centre the text block vertically: 18px line pitch, +4 converts line centre to baseline.
  const top = y + h / 2 - ((n - 1) * 9) + 4;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={hl ? C.hlBg : soft ? C.soft : C.card}
        stroke={hl ? C.hl : C.line} strokeWidth={hl ? 2 : 1.5} strokeDasharray={dashed ? "5 4" : undefined} />
      <text x={tx} y={top} textAnchor={anchor} fontSize="13" fontWeight="600" fill={dashed ? C.sub : C.text}>{title}</text>
      {sub.map((s, i) => (
        <text key={i} x={tx} y={top + 18 * (i + 1)} textAnchor={anchor} fontSize="11" fill={C.sub}>{s}</text>
      ))}
    </g>
  );
}

function Line({ d, hl, dashed, label, lx, ly, anchor = "start" }: { d: string; hl?: boolean; dashed?: boolean; label?: string; lx?: number; ly?: number; anchor?: "start" | "middle" | "end" }) {
  const color = hl ? C.hl : C.sub;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={hl ? 2 : 1.25} strokeDasharray={dashed ? "5 4" : undefined} markerEnd={hl ? "url(#arh)" : "url(#ar)"} />
      {label && <text x={lx} y={ly} textAnchor={anchor} fontSize="11" fill={C.sub}>{label}</text>}
    </g>
  );
}

const Panel = ({ x, y, w, h, title, foot }: { x: number; y: number; w: number; h: number; title: string; foot: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.line} strokeWidth="1.5" />
    <text x={x + w / 2} y={y + 32} textAnchor="middle" fontSize="13" fontWeight="600" fill={C.text}>{title}</text>
    <text x={x + w / 2} y={y + h - 18} textAnchor="middle" fontSize="11" fill={C.text}>{foot}</text>
  </g>
);

export function AccessModels() {
  return (
    <Figure title="The arrow flips: the instance calls out instead of listening" w={900} h={420}>
      <Panel x={10} y={10} w={420} h={400} title="Classic: reach the port, hold the key" foot="Control point: network reach + key file" />
      <Box x={90} y={60} w={260} h={64} title="Engineer" sub={["holds a key pair"]} />
      <Line d="M220 124V170" label="SSH + key" lx={232} ly={152} />
      <Box x={90} y={170} w={260} h={64} title="Bastion host" sub={["port 22 open to a CIDR"]} />
      <Line d="M220 234V280" label="SSH + key" lx={232} ly={262} />
      <Box x={90} y={280} w={260} h={64} title="Instance" sub={["port 22 open to the bastion"]} />

      <Panel x={470} y={10} w={420} h={400} title="Session Manager: the instance calls out" foot="Control point: IAM policy, tags, logs" />
      <Box x={550} y={60} w={260} h={64} title="Engineer" sub={["holds an IAM identity"]} />
      <Line d="M680 124V170" label="StartSession, IAM" lx={692} ly={152} />
      <Box x={550} y={170} w={260} h={64} title="Session Manager (AWS)" sub={["evaluates IAM policy"]} hl />
      <Line d="M680 280V236" hl label="outbound HTTPS 443" lx={692} ly={262} />
      <Box x={550} y={280} w={260} h={64} title="Instance" sub={["no inbound port at all"]} />
    </Figure>
  );
}

export function SessionSequence() {
  const cols = [
    { x: 150, t: "Client", s: "AWS CLI + plugin" },
    { x: 450, t: "Session Manager service", s: "authorizes and relays" },
    { x: 750, t: "SSM Agent", s: "outbound only" },
  ];
  return (
    <Figure title="Both ends dial out and AWS joins the two connections" w={900} h={560}>
      {cols.map((c) => (
        <g key={c.t}>
          <Box x={c.x - 110} y={10} w={220} h={64} title={c.t} sub={[c.s]} />
          <line x1={c.x} y1={74} x2={c.x} y2={500} stroke={C.line} strokeDasharray="4 4" />
        </g>
      ))}
      <Line d="M150 120H446" label="1. StartSession with IAM credentials" lx={298} ly={110} anchor="middle" />
      <Box x={280} y={146} w={340} h={40} title="2. Authorize: IAM policy, managed node" soft />
      <Line d="M450 230H154" dashed label="3. SessionId, StreamUrl, token" lx={298} ly={220} anchor="middle" />
      <Line d="M150 290H446" hl label="4. WebSocket to StreamUrl with token" lx={298} ly={280} anchor="middle" />
      <Line d="M450 340H746" label="5. Signal on control channel" lx={598} ly={330} anchor="middle" />
      <Line d="M750 390H454" hl label="6. Agent opens data channel" lx={602} ly={380} anchor="middle" />
      <Box x={150} y={430} w={600} h={44} title="7. Stdin and stdout relayed by AWS, shell runs as ssm-user" hl />
      <line x1={150} y1={526} x2={190} y2={526} stroke={C.hl} strokeWidth="2" />
      <text x={202} y={530} fontSize="11" fill={C.sub}>Highlighted: the two outbound data connections AWS joins</text>
    </Figure>
  );
}

export function ControlEvidence() {
  const rows = [
    ["1. Human IAM policy", ["Which instances (tags), which session document,", "and whether SendCommand is also allowed"], "CloudTrail", ["Who started a session, when, from which IP,", "on which instance. Not what was typed."]],
    ["2. Session preferences", ["Run As user, idle timeout, maximum duration,", "KMS key, log destinations (S3, CloudWatch)"], "Session transcript", ["Commands and output of interactive shells,", "not of port-forwarding or SSH sessions"]],
    ["3. The host", ["sudo rights of ssm-user, local OS account,", "and any local audit or login policy"], "Host-level audit", ["auditd and OS logs, only if you set them up", "the route to command-level evidence"]],
  ] as const;
  return (
    <Figure title="Each layer of control leaves a different kind of evidence" w={900} h={380}>
      <text x={26} y={20} fontSize="12" fontWeight="600" fill={C.sub}>Control</text>
      <text x={512} y={20} fontSize="12" fontWeight="600" fill={C.sub}>Evidence it leaves</text>
      {rows.map(([t, s, et, es], i) => {
        const y = 36 + i * 112;
        return (
          <g key={t}>
            <Box x={10} y={y} w={440} h={96} title={t} sub={[...s]} left />
            <Line d={`M452 ${y + 48}H494`} />
            <Box x={496} y={y} w={394} h={96} title={et} sub={[...es]} left soft />
          </g>
        );
      })}
    </Figure>
  );
}

export function PrivateNetwork() {
  return (
    <Figure title="No internet route needed: the agent reaches AWS through endpoints" w={900} h={400}>
      <rect x={10} y={10} width={550} height={380} fill="none" stroke={C.line} strokeWidth="1.5" />
      <text x={30} y={38} fontSize="13" fontWeight="600" fill={C.text}>VPC with no NAT and no internet gateway</text>
      <rect x={30} y={56} width={230} height={240} fill="none" stroke={C.line} />
      <text x={46} y={84} fontSize="13" fontWeight="600" fill={C.text}>Private subnet</text>
      <Box x={46} y={100} w={198} h={130} title="EC2 instance" sub={["SSM Agent, outbound only", "no public IP", "no inbound rule", "instance role attached"]} left />
      <rect x={290} y={56} width={240} height={240} fill="none" stroke={C.line} />
      <text x={306} y={84} fontSize="13" fontWeight="600" fill={C.text}>Interface endpoints</text>
      <Box x={306} y={100} w={208} h={40} title="ssm" />
      <Box x={306} y={152} w={208} h={40} title="ssmmessages" />
      <Box x={306} y={204} w={208} h={40} title="ec2messages (legacy)" dashed />
      <Line d="M244 172H302" hl label="443" lx={273} ly={160} anchor="middle" />
      <text x={30} y={332} fontSize="11" fill={C.sub}>Instance SG: no inbound, egress 443 only</text>
      <text x={30} y={352} fontSize="11" fill={C.sub}>Endpoint SG: inbound 443 from the instance SG</text>

      <Line d="M514 172H690" hl label="PrivateLink" lx={602} ly={160} anchor="middle" />
      <Box x={692} y={126} w={200} h={88} title="Systems Manager" sub={["authorizes with IAM", "relays the session"]} left />
      <Line d="M792 292V216" label="public API + IAM" lx={780} ly={258} anchor="end" />
      <Box x={692} y={292} w={200} h={68} title="Engineer" sub={["AWS CLI + IAM"]} left />
    </Figure>
  );
}

export function DnsFailoverFlow() {
  return (
    <Figure title="How the daemon decides: check, fail over, restore" w={900} h={560}>
      <text x={450} y={20} textAnchor="middle" fontSize="11" fill={C.sub}>For each configured record</text>
      <Box x={330} y={30} w={240} h={56} title="Check primary" sub={["every 30s"]} />
      <Line d="M400 86V108H180V128" label="OK" lx={290} ly={102} anchor="middle" />
      <Line d="M500 86V108H700V128" label="KO × 3 consecutive" lx={600} ly={102} anchor="middle" />
      <Box x={60} y={130} w={240} h={60} title="State NORMAL" sub={["counter reset"]} soft />
      <Line d="M60 160H30V58H328" dashed />
      <Box x={580} y={130} w={240} h={60} title="Check secondary" sub={["after 3 consecutive KO"]} />

      <Line d="M670 190V220H560V248" label="secondary OK" lx={615} ly={214} anchor="middle" />
      <Line d="M730 190V220H825V248" label="secondary KO" lx={778} ly={214} anchor="middle" />
      <Box x={450} y={250} w={220} h={60} title="Switch DNS to secondary" sub={["+ Discord"]} hl />
      <Box x={760} y={250} w={130} h={60} title="Discord alert" sub={["nowhere to go"]} />

      <Line d="M560 310V368" />
      <Box x={450} y={370} w={220} h={60} title="FAILOVER mode" sub={["keep checking the primary"]} soft />
      <Line d="M560 430V478" label="OK for 5 stable minutes" lx={548} ly={458} anchor="end" />
      <Box x={450} y={480} w={220} h={60} title="Restore DNS to primary" sub={["+ Discord"]} hl />
      <Line d="M450 510H180V192" dashed label="back to NORMAL" lx={192} ly={340} />

      <Box x={690} y={370} w={200} h={60} title="Check secondary" sub={["in parallel"]} soft />
      <Line d="M790 430V478" label="KO × 5 consecutive" lx={782} ly={458} anchor="end" />
      <Box x={690} y={480} w={200} h={60} title="Discord alert" sub={["degraded fallback"]} />
    </Figure>
  );
}

export function AgenticFlow() {
  return (
    <Figure title="The agent proposes, independent controls decide" w={900} h={730}>
      <Box x={30} y={20} w={240} h={56} title="Versioned policies" sub={["standards and rules"]} />
      <Box x={330} y={20} w={240} h={56} title="Developer opens project" />
      <Box x={630} y={20} w={240} h={56} title="Published CI components" sub={["GitLab catalog"]} />
      <Line d="M150 76V148H328" />
      <Line d="M750 76V148H572" />
      <Line d="M450 76V118" />
      <Box x={330} y={120} w={240} h={56} title="AI agent" sub={["loads a pinned revision"]} />
      <Line d="M450 176V208" />
      <Box x={330} y={210} w={240} h={56} title="Inspect project" sub={["read-only, then plan"]} />
      <Line d="M450 266V298" />
      <Box x={330} y={300} w={240} h={56} title="Deterministic validators" sub={["outside the model"]} soft />
      <Line d="M450 356V388" />
      <Box x={360} y={390} w={180} h={48} title="Conformant?" soft />
      <Line d="M540 414H628" label="No" lx={584} ly={406} anchor="middle" />
      <Box x={630} y={386} w={240} h={56} title="Block and remediate" sub={["dependent work stops"]} />
      <Line d="M750 386V328H572" dashed label="re-validate" lx={762} ly={360} />
      <Line d="M450 438V478" label="Yes" lx={462} ly={462} />
      <Box x={330} y={480} w={240} h={56} title="Implement on branch" sub={["never on main"]} />
      <Line d="M450 536V568" />
      <Box x={330} y={570} w={240} h={56} title="GitLab CI + MR approval" sub={["server-side"]} soft />
      <Line d="M450 626V658" hl />
      <Box x={330} y={660} w={240} h={56} title="Human-controlled merge" hl />
      <rect x={30} y={640} width={14} height={14} fill={C.card} stroke={C.line} />
      <text x={52} y={651} fontSize="11" fill={C.sub}>agent work</text>
      <rect x={30} y={664} width={14} height={14} fill={C.soft} stroke={C.line} />
      <text x={52} y={675} fontSize="11" fill={C.sub}>independent control</text>
    </Figure>
  );
}

const Bracket = ({ y1, y2, title, sub }: { y1: number; y2: number; title: string; sub: string }) => (
  <g>
    <path d={`M296 ${y1}H290V${y2}H296`} fill="none" stroke={C.line} strokeWidth="1.5" />
    <text x={278} y={(y1 + y2) / 2 - 2} textAnchor="end" fontSize="12" fontWeight="600" fill={C.text}>{title}</text>
    <text x={278} y={(y1 + y2) / 2 + 16} textAnchor="end" fontSize="11" fill={C.sub}>{sub}</text>
  </g>
);

export function ControlLayers() {
  const steps: [string, string[]?, boolean?][] = [
    ["Agent wants to act"], ["Local action hook"], ["Worktree mutation"], ["Local validators"],
    ["Feature branch + MR"], ["Server CI + approval rules"], ["Authorized human merge", [], true],
  ];
  return (
    <Figure title="Each layer can stop the change; only the server layer is a boundary" w={900} h={630}>
      {steps.map(([t, sub, hl], i) => (
        <Box key={t} x={320} y={20 + i * 90} w={260} h={56} title={t} sub={sub} hl={hl} />
      ))}
      {steps.slice(1).map((_, i) => (
        <Line key={i} d={`M450 ${76 + i * 90}V${108 + i * 90}`} hl={i === 5}
          label={[, "allowed", , "pass", , "pass"][i]} lx={462} ly={96 + i * 90} />
      ))}
      <Box x={680} y={290} w={190} h={56} title="Stop and explain" />
      <Line d="M580 138H775V288" label="denied" lx={600} ly={130} />
      <Line d="M580 318H678" label="failure" lx={600} ly={310} />
      <Line d="M580 498H775V348" label="failure" lx={600} ly={490} />
      <Bracket y1={110} y2={346} title="LOCAL · guardrails" sub="agent environment" />
      <Bracket y1={380} y2={616} title="GITLAB · boundary" sub="server-side, survives bypass" />
    </Figure>
  );
}

export function WorkflowStates() {
  const states: [string, string[]?][] = [
    ["Discovery", ["read-only inspection"]], ["Audit"], ["Plan"], ["Await approval", ["plan-scoped consent"]],
    ["Integrate"], ["Validate"], ["MR ready", ["evidence attached"]],
  ];
  const labels = [, "gates pass", , "approved", , "all checks pass"];
  return (
    <Figure title="Integration as a state machine, not “work until done”" w={900} h={570}>
      {states.map(([t, sub], i) => (
        <Box key={t} x={340} y={20 + i * 80} w={220} h={48} title={t} sub={sub} hl={i === 6} />
      ))}
      {labels.map((l, i) => (
        <Line key={i} d={`M450 ${68 + i * 80}V${98 + i * 80}`} label={l} lx={462} ly={88 + i * 80} />
      ))}
      <Box x={680} y={100} w={180} h={48} title="Blocked" />
      <Line d="M560 114H678" label="gate failed" lx={619} ly={108} anchor="middle" />
      <Line d="M680 134H562" label="remediated" lx={619} ly={148} anchor="middle" />
      <Line d="M340 284H290V204H338" dashed label="revision requested" lx={280} ly={248} anchor="end" />
      <Line d="M560 444H610V364H562" dashed label="fix required" lx={620} ly={408} />
    </Figure>
  );
}

export function CatalogGap() {
  return (
    <Figure title="Handling a catalog gap without bypassing review" w={900} h={650}>
      <Box x={30} y={20} w={250} h={56} title="Consumer needs a capability" />
      <Line d="M155 76V118" />
      <Box x={30} y={120} w={250} h={56} title="Published component exists?" soft />
      <Line d="M280 148H328" label="No" lx={304} ly={140} anchor="middle" />
      <Box x={330} y={120} w={220} h={56} title="Reusable across projects?" soft />
      <Line d="M550 148H608" label="Yes" lx={579} ly={140} anchor="middle" />
      <Line d="M440 176V208" label="No" lx={452} ly={196} />
      <Box x={330} y={210} w={220} h={56} title="Project-specific job" sub={["stays in the app repo"]} />
      {[
        ["Author component", "catalog feature branch"],
        ["Contract + integration tests", "fixture projects"],
        ["Draft MR in catalog", "agent stops here"],
        ["DevOps review + approval", "human"],
      ].map(([t, s], i) => (
        <g key={t}>
          <Box x={610} y={120 + i * 90} w={260} h={56} title={t} sub={[s]} />
          <Line d={`M740 ${176 + i * 90}V${208 + i * 90}`} />
        </g>
      ))}
      <Box x={610} y={480} w={260} h={56} title="Publish catalog release" sub={["semantic version tag"]} hl />
      <Line d="M155 176V568" label="Yes: pin approved release" lx={167} ly={360} />
      <Line d="M440 266V568" />
      <Line d="M740 536V568" hl label="consumer waits, then pins" lx={728} ly={556} anchor="end" />
      <Box x={30} y={570} w={840} h={60} title="Validate consumer CI and open MR" sub={["catalog includes pinned to exact released versions"]} hl />
    </Figure>
  );
}

// The figures below use a 760-wide canvas so they render near 1:1 in the article column.

export function ProgressiveLoading() {
  const stages: [string, string[], string][] = [
    ["Discovery", ["name + description", "~100 tokens per skill", "loaded for every skill"], "always in context"],
    ["Execution", ["SKILL.md body", "kept under 500 lines", "only the activated skill"], "only when activated"],
    ["On demand", ["scripts/, references/", "read when a step needs it", "never preloaded"], "only when a step runs"],
  ];
  return (
    <Figure title="Progressive loading in the open Agent Skills format" w={760} h={200}>
      {stages.map(([t, sub, cost], i) => (
        <g key={t}>
          <Box x={10 + i * 270} y={20} w={196} h={100} title={t} sub={sub} hl={i === 0} left />
          <text x={108 + i * 270} y={146} textAnchor="middle" fontSize="11" fill={C.sub}>{cost}</text>
        </g>
      ))}
      <Line d="M206 70H278" label="relevant?" lx={242} ly={60} anchor="middle" />
      <Line d="M476 70H548" label="needs it?" lx={512} ly={60} anchor="middle" />
      <text x={380} y={186} textAnchor="middle" fontSize="12" fontWeight="600" fill={C.text}>Thousands of skills fit because only discovery is paid for all of them</text>
    </Figure>
  );
}

export function SkillGovernance() {
  const tiers: [string, string[], boolean?][] = [
    ["Domain", ["one team's workflows", "peer review + CI"]],
    ["Core", ["widely used", "platform team reviews"]],
    ["Always-on", ["~100 skills, on by default", "curated, general purpose"], true],
  ];
  const layers = ["enterprise", "team", "repository", "directory", "user", "override"];
  return (
    <Figure title="One repository, three maturity tiers, one CLI to every agent" w={760} h={470}>
      <Box x={10} y={60} w={150} h={252} title="Teams" sub={["author and own", "their skills"]} />
      {["author", "promote", "curate"].map((l, i) => (
        <Line key={l} d={`M160 ${96 + i * 90}H268`} label={l} lx={205} ly={88 + i * 90} anchor="middle" />
      ))}
      <rect x={250} y={20} width={260} height={310} fill="none" stroke={C.line} strokeWidth="1.5" />
      <text x={380} y={44} textAnchor="middle" fontSize="13" fontWeight="600" fill={C.text}>One skills repo (Git)</text>
      {tiers.map(([t, sub, hl], i) => (
        <Box key={t} x={270} y={60 + i * 90} w={220} h={72} title={t} sub={sub} hl={hl} />
      ))}
      <Line d="M510 186H578" hl label="ships" lx={544} ly={176} anchor="middle" />
      <Box x={580} y={120} w={170} h={132} title="aifx CLI" sub={["skills + plugins", "auth, MCP tools", "agent config", "observability"]} hl />
      <Line d="M665 252V290" />
      <Box x={580} y={292} w={170} h={72} title="Agent environments" sub={["Claude Code, Codex,", "OpenCode"]} />
      <text x={10} y={398} fontSize="12" fontWeight="600" fill={C.text}>aifx merges six configuration layers, broadest first</text>
      {layers.map((l, i) => (
        <Box key={l} x={10 + i * 124} y={412} w={116} h={40} title={l} soft />
      ))}
    </Figure>
  );
}

export function SkillEvaluation() {
  const steps: [string, string[], boolean?][] = [
    ["spec.md", ["goal, outputs, allowed tools", "target agents and models"]],
    ["Skill Workshop", ["generates SKILL.md + test prompts", "regenerated as models change"], true],
    ["Linter", ["numbered steps, concrete commands", "explicit failure recovery"]],
    ["Scenario evals", ["5% golden cases, mocked tools", "80% real prompts, trajectory", "15% graded by the author"]],
    ["Ablation", ["same prompts, with vs without", "blind comparison"]],
  ];
  const ys = [20, 110, 200, 290, 398];
  const hs = [64, 64, 64, 82, 64];
  const bars: [string, number, number, string][] = [
    ["Tool calls", 100, 113, "+13%"],
    ["Tool errors", 1, 6, "6×"],
    ["Duration", 100, 131, "+31%"],
  ];
  return (
    <Figure title="From spec to rollout: every skill has to earn its place" w={760} h={580}>
      {steps.map(([t, sub, hl], i) => (
        <g key={t}>
          <Box x={10} y={ys[i]} w={280} h={hs[i]} title={t} sub={sub} hl={hl} left />
          <Line d={`M150 ${ys[i] + hs[i]}V${(ys[i + 1] ?? 488) - 2}`} />
        </g>
      ))}
      <Box x={10} y={488} w={280} h={50} title="Roll out, or retire the skill" hl />
      <text x={305} y={322} fontSize="11" fill={C.sub}>isolated runs: Minion, AES, devpods</text>
      <text x={305} y={342} fontSize="11" fill={C.sub}>70–90% pass beats a suspicious 100%</text>

      <Line d="M290 430H328" hl />
      <rect x={330} y={370} width={420} height={190} fill="none" stroke={C.line} strokeWidth="1.5" />
      <text x={346} y={394} fontSize="13" fontWeight="600" fill={C.text}>Ablation: data-warehouse skill</text>
      <rect x={346} y={406} width={12} height={8} fill={C.hl} />
      <text x={364} y={414} fontSize="11" fill={C.sub}>with skill</text>
      <rect x={440} y={406} width={12} height={8} fill={C.line} />
      <text x={458} y={414} fontSize="11" fill={C.sub}>without (lower is better)</text>
      {bars.map(([label, withV, without, delta], i) => {
        const y = 442 + i * 34;
        const max = Math.max(withV, without);
        return (
          <g key={label}>
            <text x={346} y={y} fontSize="11" fill={C.text}>{label}</text>
            <rect x={440} y={y - 12} width={(230 * withV) / max} height={8} fill={C.hl} />
            <rect x={440} y={y - 2} width={(230 * without) / max} height={8} fill={C.line} />
            <text x={680} y={y + 5} fontSize="11" fill={C.sub}>{delta}</text>
          </g>
        );
      })}
      <text x={346} y={542} fontSize="12" fontWeight="600" fill={C.text}>With-skill run won 87% of blind comparisons</text>
    </Figure>
  );
}

export function AgentCost() {
  const moves: [string, string, string[]][] = [
    ["deterministic", "Code Mode: scripts call the tool gateway", ["100+ MCP tool definitions = 50–70k tokens", "before the first prompt; scripts return results only"]],
    ["lookups", "Sub-agent on a cheaper model", ["runs elsewhere, returns a bounded summary", "tracing skill: −46% cost per invocation"]],
    ["always needed", "Script runs when the skill loads", ["data fetched without an extra model turn", "search skill: 4 turns → 3, −32% cost"]],
    ["polling", "Background agent on a cheaper model", ["watches pull request status off the main session", "polling was ~1/3 of spend in the top-20 sessions"]],
  ];
  return (
    <Figure title="Fewer LLM calls, not just cheaper ones" w={760} h={460}>
      <Box x={10} y={20} w={170} h={418} title="Main agent session" sub={["expensive model"]} hl />
      {moves.map(([label, t, sub], i) => {
        const y = 20 + i * 110;
        return (
          <g key={t}>
            <Line d={`M180 ${y + 44}H288`} label={label} lx={234} ly={y + 36} anchor="middle" />
            <Box x={290} y={y} w={460} h={88} title={t} sub={sub} left />
          </g>
        );
      })}
    </Figure>
  );
}

export function PapercutLoop() {
  return (
    <Figure title="Production friction becomes the next eval case" w={760} h={360}>
      <Box x={10} y={40} w={190} h={80} title="Agent runs a skill" sub={["any skill"]} />
      <Line d="M200 80H283" label="friction" lx={242} ly={72} anchor="middle" />
      <Box x={285} y={40} w={190} h={80} title="log-papercut" sub={["tried / expected / got", "suggested fix"]} hl />
      <Line d="M475 80H558" />
      <Box x={560} y={40} w={190} h={80} title="Dashboard" sub={["grouped by skill"]} />
      <Line d="M655 120V258" label="triage" lx={667} ly={194} />
      <Box x={560} y={260} w={190} h={80} title="Root cause + fix" sub={["owning team"]} />
      <Line d="M560 300H477" />
      <Box x={285} y={260} w={190} h={80} title="Evals + regressions" sub={["the failure becomes a test"]} soft />
      <Line d="M285 300H202" />
      <Box x={10} y={260} w={190} h={80} title="Release the fix" sub={["back to every agent"]} />
      <Line d="M105 260V122" hl label="next run" lx={117} ly={194} />
      <Box x={285} y={150} w={190} h={56} title="Human feedback" sub={["rejected or reworked PRs"]} dashed />
      <Line d="M380 206V258" dashed />
    </Figure>
  );
}

// Animated figures: `at` is the second of the 6s loop when the element lights up.
// Both overlays are invisible at rest, so reduced motion leaves a plain diagram.
const Flow = ({ d, at }: { d: string; at: number }) => (
  <path d={d} pathLength={100} className="fig-flow" fill="none" stroke={C.hl} strokeWidth="4" style={{ animationDelay: `${at}s` }} />
);
const Glow = ({ x, y, w, h, at }: { x: number; y: number; w: number; h: number; at: number }) => (
  <rect x={x} y={y} width={w} height={h} className="fig-glow" fill="none" stroke={C.hl} strokeWidth="3" style={{ animationDelay: `${at}s` }} />
);

export function VerifyLoop() {
  const boxes: [number, number, string, string, boolean?][] = [
    [10, 20, "Write code", "one change"],
    [280, 20, "Run the app", "the real thing"],
    [550, 20, "Observe", "tests, logs, screenshots"],
    [550, 160, "Goal met?", "judged on the evidence"],
    [280, 160, "Diagnose", "what did the run show?"],
    [550, 300, "Done, with proof", "evidence attached", true],
  ];
  const lines = ["M210 55H278", "M480 55H548", "M650 90V158", "M550 195H482", "M280 195H110V92"];
  return (
    <Figure title="The agent closes the loop itself, instead of asking you to test" w={760} h={390} animated>
      {lines.map((d) => <Line key={d} d={d} />)}
      <Line d="M650 230V298" hl label="yes" lx={662} ly={268} />
      <text x={515} y={186} textAnchor="middle" fontSize="11" fill={C.sub}>no</text>
      <text x={122} y={146} fontSize="11" fill={C.sub}>fix and rerun</text>
      {boxes.map(([x, y, t, sub, hl], i) => (
        <g key={t}>
          <Box x={x} y={y} w={200} h={70} title={t} sub={[sub]} hl={hl} />
          {i < 5 && <Glow x={x} y={y} w={200} h={70} at={i * 1.2} />}
        </g>
      ))}
      {lines.map((d, i) => <Flow key={d} d={d} at={i * 1.2 + 0.5} />)}
    </Figure>
  );
}

export function PlaytestGrid() {
  const rows: [string, string, number][] = [
    ["Autopilot", "steers, jumps, tricks", 4],
    ["Hold one key", "up arrow, nothing else", 2],
    ["No input", "hands off", 0],
  ];
  return (
    <Figure title="Race wins by control input: holding one key should not win" w={760} h={320} animated>
      <text x={250} y={24} fontSize="12" fontWeight="600" fill={C.sub}>Four riders, one race each</text>
      {rows.map(([t, sub, wins], r) => {
        const y = 40 + r * 84;
        return (
          <g key={t}>
            <text x={10} y={y + 30} fontSize="13" fontWeight="600" fill={C.text}>{t}</text>
            <text x={10} y={y + 48} fontSize="11" fill={C.sub}>{sub}</text>
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <Box x={250 + i * 92} y={y} w={80} h={64} title={i < wins ? "win" : "loss"} hl={i < wins} dashed={i >= wins} />
                <Glow x={250 + i * 92} y={y} w={80} h={64} at={(r * 4 + i) * 0.4} />
              </g>
            ))}
            <text x={640} y={y + 37} fontSize="13" fontWeight="600" fill={r === 1 ? C.hl : C.text}>{wins}/4{r === 1 && "  bug"}</text>
          </g>
        );
      })}
      <text x={10} y={308} fontSize="11" fill={C.sub}>Wins are grouped to the left; columns do not identify a specific rider.</text>
    </Figure>
  );
}

export function AgentContexts() {
  const rows: [string, string, string, string, string][] = [
    ["full history", "Parallel explorer", "knows every decision", "A second solution", "compare, keep one"],
    ["code only", "Independent reviewer", "knows no decisions", "Objections", "free of author bias"],
    ["one zone each", "Targeted testers", "know their own area", "Reproducible bugs", "or it does not count"],
  ];
  return (
    <Figure title="Choose what each agent knows before choosing how many to run" w={760} h={320} animated>
      <Box x={10} y={20} w={150} h={280} title="Main session" sub={["owns the goal"]} hl />
      {rows.map(([label, t, sub, out, outSub], i) => {
        const y = 20 + i * 100;
        return (
          <g key={t}>
            <Line d={`M160 ${y + 40}H288`} label={label} lx={222} ly={y + 30} anchor="middle" />
            <Box x={290} y={y} w={200} h={80} title={t} sub={[sub]} />
            <Line d={`M490 ${y + 40}H548`} />
            <Box x={550} y={y} w={200} h={80} title={out} sub={[outSub]} soft />
            <Flow d={`M160 ${y + 40}H288`} at={i * 0.5} />
            <Glow x={290} y={y} w={200} h={80} at={i * 0.5 + 1.2} />
            <Flow d={`M490 ${y + 40}H548`} at={i * 0.5 + 2.4} />
            <Glow x={550} y={y} w={200} h={80} at={i * 0.5 + 3.4} />
          </g>
        );
      })}
    </Figure>
  );
}

export function WorktreeLanes() {
  const lanes: [string, string, string][] = [
    ["../app-feature", "branch feature", "port 3001 · db app_feature"],
    ["../app-refactor", "branch refactor", "port 3002 · db app_refactor"],
    ["../app-review", "detached, review only", "port 3003 · db app_review"],
  ];
  return (
    <Figure title="One repository, three sessions, nothing shared at runtime" w={760} h={320} animated>
      <Box x={10} y={20} w={150} h={280} title="Git repository" sub={["one history"]} />
      <Box x={600} y={20} w={150} h={280} title="Pull request" sub={["CI", "human review", "protected main"]} hl />
      {lanes.map(([t, branch, env], i) => {
        const y = 20 + i * 100;
        const back = i === 2 ? "comments" : "push";
        return (
          <g key={t}>
            <Line d={`M160 ${y + 40}H238`} />
            <Box x={240} y={y} w={260} h={80} title={t} sub={[branch, env]} />
            <Line d={`M500 ${y + 40}H598`} label={back} lx={546} ly={y + 30} anchor="middle" />
            <Flow d={`M160 ${y + 40}H238`} at={i * 0.4} />
            <Glow x={240} y={y} w={260} h={80} at={i * 0.4 + 1.2} />
            <Flow d={`M500 ${y + 40}H598`} at={i * 0.9 + 2.6} />
          </g>
        );
      })}
    </Figure>
  );
}

export function ProjectMemory() {
  const write = "M110 90V204H168";
  const read = "M590 204H650V92";
  return (
    <Figure title="The conversation fades, the files stay" w={760} h={290} animated>
      <Box x={10} y={20} w={200} h={70} title="Session 1" sub={["decides, tries, fails"]} />
      <Line d="M210 55H278" dashed />
      <Box x={280} y={20} w={200} h={70} title="Compaction" sub={["details can be lost"]} dashed />
      <Line d="M480 55H548" dashed />
      <Box x={550} y={20} w={200} h={70} title="Session 2" sub={["starts from the files"]} />
      <rect x={170} y={136} width={420} height={136} fill="none" stroke={C.line} strokeWidth="1.5" />
      <text x={380} y={160} textAnchor="middle" fontSize="13" fontWeight="600" fill={C.text}>On disk, in the repository</text>
      <Box x={186} y={176} w={186} h={80} title="CLAUDE.md" sub={["how to work here"]} soft />
      <Box x={388} y={176} w={186} h={80} title="NOTES.md" sub={["why, and what is next"]} hl />
      <Line d={write} hl label="writes" lx={98} ly={150} anchor="end" />
      <Line d={read} hl label="reads" lx={662} ly={150} />
      <Glow x={10} y={20} w={200} h={70} at={0} />
      <Flow d={write} at={0.8} />
      <Glow x={186} y={176} w={186} h={80} at={2} />
      <Glow x={388} y={176} w={186} h={80} at={2} />
      <Flow d={read} at={3.2} />
      <Glow x={550} y={20} w={200} h={70} at={4.3} />
    </Figure>
  );
}

export function LostSave() {
  const steps: [string, string][] = [
    ["1. Run finishes", "496,682 points"],
    ["2. Celebration", "3 s before saving"],
    ["3. Pause, restart", "the timer stops"],
    ["4. New run", "best score: 0"],
  ];
  return (
    <Figure title="Four ordinary events, one lost score" w={760} h={250} animated>
      {steps.map(([t, sub], i) => (
        <g key={t}>
          <Box x={10 + i * 194} y={20} w={158} h={76} title={t} sub={[sub]} />
          {i < 3 && <Line d={`M${168 + i * 194} 58H${202 + i * 194}`} />}
          {i < 3 && <Flow d={`M${168 + i * 194} 58H${202 + i * 194}`} at={i * 1.4 + 0.8} />}
          <Glow x={10 + i * 194} y={20} w={158} h={76} at={i * 1.4} />
        </g>
      ))}
      <Line d="M283 96V158" dashed label="never happens" lx={271} ly={132} anchor="end" />
      <Box x={204} y={160} w={158} h={70} title="Save to disk" sub={["skipped"]} dashed />
      <Line d="M477 96V158" hl label="the fix" lx={489} ly={132} />
      <Box x={398} y={160} w={352} h={70} title="Pausing saves a finished run at once" sub={["no window left between finish and save"]} hl />
    </Figure>
  );
}
