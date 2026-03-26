export function BenchmarkToggle({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}>
      <option value="startup">Startup</option>
      <option value="oss">Open Source</option>
      <option value="enterprise">Enterprise</option>
    </select>
  );
}
