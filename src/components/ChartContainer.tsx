import React from "react";
import Chart from "./Chart";

type SingleSeriesDatum = [number, number | null];
type MultiSeriesDatum = [number, (number | null)[]];

interface ChartContainerProps {
    title: string;
    data: SingleSeriesDatum[] | MultiSeriesDatum[];
    type: "single" | "multi";
}

const ChartContainer: React.FC<ChartContainerProps> = ({
    title,
    data,
    type,
}) => (
    <div className="bg-white rounded-lg shadow p-6 flex flex-col justify-center items-center gap-3 w-full max-w-2xl mx-auto mb-4">
        <h2 className="text-xl font-bold mb-2 text-blue-700">{title}</h2>
        <Chart data={data} type={type} />
    </div>
);

export default ChartContainer;
