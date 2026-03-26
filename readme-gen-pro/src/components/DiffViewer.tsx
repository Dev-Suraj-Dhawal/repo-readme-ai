import { diffLines } from "diff";

export function DiffViewer({ original, generated }: { original: string; generated: string }) {
  const diff = diffLines(original, generated);

  return (
    <pre>
      {diff.map((part, i) => (
        <span
          key={i}
          style={{
            backgroundColor: part.added
              ? "#144212"
              : part.removed
              ? "#420d0d"
              : "transparent"
          }}
        >
          {part.value}
        </span>
      ))}
    </pre>
  );
}
