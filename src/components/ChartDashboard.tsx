import React from "react";
import ChartContainer from "./ChartContainer";

type SingleSeriesDatum = [number, number | null];
type MultiSeriesDatum = [number, (number | null)[]];
type ChartData =
    | {
          title: string;
          data: SingleSeriesDatum[];
      }
    | {
          title: string;
          data: MultiSeriesDatum[];
      };

const isMultiSeries = (
    data: SingleSeriesDatum[] | MultiSeriesDatum[]
): data is MultiSeriesDatum[] => {
    return data.some(([, val]) => Array.isArray(val));
};

interface ChartDashboardProps {
    charts: ChartData[];
}

const ChartDashboard: React.FC<ChartDashboardProps> = ({ charts }) => (
    <div className="flex flex-col gap-10">
        {charts.map((chart, i) => (
            <ChartContainer
                key={i}
                title={chart.title}
                data={chart.data}
                type={isMultiSeries(chart.data) ? "multi" : "single"}
            />
        ))}
    </div>
);

export default ChartDashboard;
