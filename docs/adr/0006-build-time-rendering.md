# 6. Build-time maths and diagrams

## Context

KaTeX HTML output and Shiki use inline styles. Mermaid is a large browser library.

## Decision

Render KaTeX as MathML only; convert highlighter styles to classes; render Mermaid to committed SVG with a source digest.

## Consequences

No maths CSS, fonts or diagram JavaScript, and `style-src 'self'`. MathML typography depends on the reader's math font. Diagrams are rendered by a command and checked for staleness.
