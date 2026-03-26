import mermaid from "mermaid";

export function prepareMarkdown(md: string) {
  if (md.includes("```mermaid")) {
    mermaid.initialize({ startOnLoad: false, theme: "dark" });
    
  }
  return md;
}
