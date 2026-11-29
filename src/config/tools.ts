export type Tool = { name: string; url: string; use: string };

/** A reference toolbox. Listing a tool is not a claim of endorsement. */
export const TOOLBOX: { group: string; tools: Tool[] }[] = [
  {
    group: "Reverse engineering and fuzzing",
    tools: [
      {
        name: "Ghidra",
        url: "https://github.com/NationalSecurityAgency/ghidra",
        use: "Static binary analysis and decompilation.",
      },
      {
        name: "radare2",
        url: "https://github.com/radareorg/radare2",
        use: "Scriptable command-line binary analysis.",
      },
      {
        name: "AFL++",
        url: "https://github.com/AFLplusplus/AFLplusplus",
        use: "Coverage-guided fuzzing of user-space targets.",
      },
      {
        name: "syzkaller",
        url: "https://github.com/google/syzkaller",
        use: "Coverage-guided operating system kernel fuzzing.",
      },
    ],
  },
  {
    group: "Detection and forensics",
    tools: [
      {
        name: "Zeek",
        url: "https://zeek.org/",
        use: "Structured network protocol telemetry.",
      },
      {
        name: "Suricata",
        url: "https://suricata.io/",
        use: "Network intrusion detection and traffic logging.",
      },
      {
        name: "YARA",
        url: "https://virustotal.github.io/yara/",
        use: "Pattern rules for classifying files.",
      },
      {
        name: "Volatility 3",
        url: "https://github.com/volatilityfoundation/volatility3",
        use: "Memory image analysis.",
      },
    ],
  },
  {
    group: "Machine learning",
    tools: [
      {
        name: "PyTorch",
        url: "https://pytorch.org/",
        use: "Model training and experimentation.",
      },
      {
        name: "scikit-learn",
        url: "https://scikit-learn.org/",
        use: "Classical models and evaluation metrics.",
      },
      {
        name: "PyOD",
        url: "https://github.com/yzhao062/pyod",
        use: "Outlier detection algorithms with a shared interface.",
      },
    ],
  },
  {
    group: "Supply chain and infrastructure",
    tools: [
      {
        name: "Podman",
        url: "https://podman.io/",
        use: "Daemonless, rootless containers.",
      },
      {
        name: "Trivy",
        url: "https://github.com/aquasecurity/trivy",
        use: "Vulnerability and misconfiguration scanning.",
      },
      {
        name: "Syft",
        url: "https://github.com/anchore/syft",
        use: "Software bill of materials generation.",
      },
      {
        name: "OSV-Scanner",
        url: "https://github.com/google/osv-scanner",
        use: "Dependency checks against the OSV database.",
      },
      {
        name: "OpenBao",
        url: "https://openbao.org/",
        use: "Secret storage and short-lived credentials.",
      },
      {
        name: "OpenResty",
        url: "https://openresty.org/",
        use: "Nginx with Lua for edge logic.",
      },
    ],
  },
];
