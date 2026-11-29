import {
  Binary,
  Bug,
  Container,
  Crosshair,
  Fingerprint,
  Globe,
  KeyRound,
  type LucideIcon,
  Network,
  Shield,
} from "lucide-react";
import type { Category } from "./taxonomy";

export type Domain = { category: Category; summary: string; icon: LucideIcon };

export const RESEARCH_DOMAINS: Domain[] = [
  {
    category: "offensive-security",
    icon: Crosshair,
    summary: "Authorised attack-path analysis, fuzzing and adversary emulation.",
  },
  {
    category: "defensive-security",
    icon: Shield,
    summary: "Telemetry, detection engineering and containment design.",
  },
  {
    category: "malware-research",
    icon: Bug,
    summary: "Isolated analysis environments and reverse-engineering method.",
  },
  {
    category: "artificial-intelligence",
    icon: Network,
    summary: "Machine learning for security, and the security of models.",
  },
  {
    category: "applied-cryptography",
    icon: KeyRound,
    summary: "Protocol use, key handling and side-channel testing.",
  },
  {
    category: "privacy-engineering",
    icon: Fingerprint,
    summary: "Anonymity networks, data minimisation and secret management.",
  },
  {
    category: "digital-forensics",
    icon: Binary,
    summary: "Evidence acquisition, integrity and timeline reconstruction.",
  },
  {
    category: "devsecops",
    icon: Container,
    summary: "Hardened delivery pipelines, containers and infrastructure.",
  },
  {
    category: "geospatial-intelligence",
    icon: Globe,
    summary: "Spatial data systems and location analysis with care for privacy.",
  },
];
