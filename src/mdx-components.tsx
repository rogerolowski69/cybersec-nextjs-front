import type { MDXComponents } from "mdx/types";
import { CVSSBadge, ResearchStatus, TechnologyBadge } from "@/components/mdx/badges";
import {
  CodeBlock,
  CollapsibleSection,
  FileTree,
  MathExpression,
  Pre,
  ReferenceList,
  TerminalBlock,
  Timeline,
} from "@/components/mdx/blocks";
import { ContentLink } from "@/components/mdx/content-link";
import {
  ArchitectureDiagram,
  ImageComparison,
  MermaidDiagram,
} from "@/components/mdx/diagrams";
import {
  Callout,
  EvidenceBlock,
  Limitations,
  ResponsibleDisclosure,
  SecurityAdvisory,
  Warning,
} from "@/components/mdx/notices";
import { ParameterExplorer } from "@/components/mdx/parameter-explorer";
import {
  BenchmarkTable,
  ComparisonTable,
  ExperimentResults,
  ScrollableTable,
  ThreatModel,
} from "@/components/mdx/tables";

export const publishingComponents = {
  ArchitectureDiagram,
  BenchmarkTable,
  Callout,
  CodeBlock,
  CollapsibleSection,
  ComparisonTable,
  CVSSBadge,
  EvidenceBlock,
  ExperimentResults,
  FileTree,
  ImageComparison,
  Limitations,
  MathExpression,
  MermaidDiagram,
  ParameterExplorer,
  ReferenceList,
  ResearchStatus,
  ResponsibleDisclosure,
  SecurityAdvisory,
  TechnologyBadge,
  TerminalBlock,
  ThreatModel,
  Timeline,
  Warning,
};

const components: MDXComponents = {
  ...publishingComponents,
  a: ContentLink,
  pre: Pre,
  table: ScrollableTable,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
