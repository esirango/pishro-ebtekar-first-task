import React, { useEffect, useState } from "react";
import ChartDashboard from "./components/ChartDashboard";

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

const App: React.FC = () => {
    const [charts, setCharts] = useState<ChartData[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch(`${process.env.PUBLIC_URL}/data/data.json`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load data.json");
                return res.json();
            })
            .then((data) => setCharts(data))
            .catch((err) => setError(err.message));
    }, []);

    if (error)
        return (
            <div className="text-red-600 font-bold text-center mt-10">
                {error}
            </div>
        );

    return (
        <div className="min-h-screen bg-gray-100">
            <h1 className="text-3xl font-extrabold text-center py-10 text-blue-800">
                Chart Dashboard
            </h1>
            <div className="container mx-auto px-2">
                <ChartDashboard charts={charts} />
            </div>
        </div>
    );
};

export default App;
