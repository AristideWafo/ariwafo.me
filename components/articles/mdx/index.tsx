import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "../CopyButton";
import { AccessModels, AgentContexts, AgentCost, AgenticFlow, CatalogGap, ControlEvidence, ControlLayers, DnsFailoverFlow, LostSave, PapercutLoop, PlaytestGrid, PrivateNetwork, ProgressiveLoading, ProjectMemory, SessionSequence, SkillEvaluation, SkillGovernance, VerifyLoop, WorkflowStates, WorktreeLanes } from "../diagrams";
import { Callout } from "./Callout";
import { TLDR } from "./TLDR";

export const mdxComponents: MDXComponents = {
  // Wrapper keeps wide tables scrolling inside the column instead of widening the page.
  table: (props) => (
    <div className="my-6 overflow-x-auto">
      <table {...props} className="!my-0" />
    </div>
  ),
  pre: CodeBlock, Callout, TLDR, AccessModels, SessionSequence, ControlEvidence, PrivateNetwork, DnsFailoverFlow,
  AgenticFlow, ControlLayers, WorkflowStates, CatalogGap,
  ProgressiveLoading, SkillGovernance, SkillEvaluation, AgentCost, PapercutLoop,
  VerifyLoop, PlaytestGrid, AgentContexts, WorktreeLanes, ProjectMemory, LostSave,
};

/** Links to an article that is not published yet render as plain text with its date, not a 404. */
export const upcomingAwareLink = (upcoming: Map<string, string>) =>
  function Link({ href = "", children, ...rest }: React.ComponentProps<"a">) {
    const date = upcoming.get(href.match(/^\/articles\/([^#?/]+)/)?.[1] ?? "");
    if (!date) return <a href={href} {...rest}>{children}</a>;
    return <span>{children} <span className="whitespace-nowrap text-muted-foreground">(coming {new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })})</span></span>;
  };
