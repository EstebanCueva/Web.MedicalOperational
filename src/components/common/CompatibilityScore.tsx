import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export function CompatibilityScore({ score, size = 170 }: { score: number; size?: number }) {
  const data = [{ name: "score", value: score }, { name: "rest", value: 100 - score }];
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} innerRadius="68%" outerRadius="88%" startAngle={90} endAngle={-270} dataKey="value" stroke="none">
            <Cell fill="#0faaa6" />
            <Cell fill="#edeff5" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-3xl font-extrabold">{score}%</p>
        <p className="text-xs text-muted-foreground">Overall Score</p>
      </div>
    </div>
  );
}
