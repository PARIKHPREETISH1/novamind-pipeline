import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PersonaMetrics } from "@/types";

interface PerformanceChartProps {
  data: PersonaMetrics[];
}

const PERSONA_COLORS: Record<string, string> = {
  STRATEGIST: "#3b82f6",
  BUILDER: "#7c3aed",
  EXPLORER: "#16a34a",
};

export function PerformanceChart({ data }: PerformanceChartProps) {
  const chartData = data.map((d) => ({
    persona: d.persona,
    "Open Rate": parseFloat((d.openRate * 100).toFixed(1)),
    "Click Rate": parseFloat((d.clickRate * 100).toFixed(1)),
    "Unsub Rate": parseFloat((d.unsubscribeRate * 100).toFixed(2)),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Performance by Persona</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="persona" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(value: number) => `${value}%`}
              contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
            <Legend />
            <Bar dataKey="Open Rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Click Rate" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Unsub Rate" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
