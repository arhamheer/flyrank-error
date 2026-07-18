export default function ToolResult({
  title,
  data,
}: {
  title: string;
  data: Record<string, string>;
}) {
  return (
    <div className="tool-result" role="region" aria-label={title}>
      <h3>{title}</h3>
      <dl>
        {Object.entries(data).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
