import React, { useRef, useEffect } from "react";
import * as d3 from "d3";

type SingleSeriesDatum = [number, number | null];
type MultiSeriesDatum = [number, (number | null)[]];

interface ChartProps {
    data: SingleSeriesDatum[] | MultiSeriesDatum[];
    type: "single" | "multi";
    colors?: string[];
    width?: number;
    height?: number;
}

const MARGIN = { top: 60, right: 40, bottom: 30, left: 40 };
const LEGEND_HEIGHT = 36;
const LEGEND_ITEM_WIDTH = 140;

const getScales = (
    xDomain: [number, number],
    yDomain: [number, number],
    innerWidth: number,
    innerHeight: number
) => ({
    xScale: d3.scaleLinear().domain(xDomain).range([0, innerWidth]),
    yScale: d3
        .scaleLinear()
        .domain([
            yDomain[0] === yDomain[1] ? yDomain[0] - 1 : yDomain[0]!,
            yDomain[0] === yDomain[1] ? yDomain[1]! + 1 : yDomain[1]!,
        ])
        .range([innerHeight, 0]),
});

const Chart: React.FC<ChartProps> = ({
    data,
    type,
    colors = ["#2563eb", "#16a34a", "#ef4444"],
    width = 500,
    height = 320,
}) => {
    const svgRef = useRef<SVGSVGElement | null>(null);

    useEffect(() => {
        d3.select(svgRef.current).selectAll("*").remove();
        const innerWidth = width - MARGIN.left - MARGIN.right;
        const innerHeight = height - MARGIN.top - MARGIN.bottom;

        const svg = d3
            .select(svgRef.current)
            .attr("width", width)
            .attr("height", height);

        // متغیرهایی برای legend در حالت multi
        let nSeries = 0;
        let seriesData: Array<[number, number | null][]> = [];

        if (type === "multi") {
            nSeries = Array.isArray((data as MultiSeriesDatum[])[0][1])
                ? ((data as MultiSeriesDatum[])[0][1] as (number | null)[])
                      .length
                : 0;
            if (nSeries > 0) {
                seriesData = Array.from({ length: nSeries }, (_, i) =>
                    (data as MultiSeriesDatum[]).map(([x, arr]) => [
                        x,
                        (arr as (number | null)[])[i] ?? null,
                    ])
                );
            }
        }

        // --- Legend: فقط اگر multi سری هستیم و سری داریم
        if (type === "multi" && nSeries > 0) {
            const legendG = svg
                .append("g")
                .attr("class", "legend-group")
                .attr("transform", `translate(${MARGIN.left},14)`);

            legendG
                .append("rect")
                .attr("width", Math.max(nSeries * LEGEND_ITEM_WIDTH, 180))
                .attr("height", LEGEND_HEIGHT)
                .attr("fill", "#fff")
                .attr("rx", 8)
                .attr("ry", 8)
                .attr("stroke", "#e5e7eb");

            const legendItems = legendG
                .selectAll(".legend-item")
                .data(seriesData)
                .enter()
                .append("g")
                .attr("class", "legend-item")
                .attr(
                    "transform",
                    (_, i) => `translate(${i * LEGEND_ITEM_WIDTH + 10}, 9)`
                );

            legendItems
                .append("rect")
                .attr("width", 18)
                .attr("height", 18)
                .attr("fill", (_, i) => colors[i] || "gray")
                .attr("rx", 4);

            legendItems
                .append("text")
                .attr("x", 26)
                .attr("y", 13)
                .attr("font-size", 14)
                .attr("fill", "#222")
                .text((_, i) => `Series ${i + 1}`);
        }

        const chartG = svg
            .append("g")
            .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

        if (type === "single") {
            const dataFiltered = (data as SingleSeriesDatum[]).filter(
                ([, val]) => val !== null && val !== undefined
            ) as [number, number][];
            if (dataFiltered.length === 0) return;
            const xDomain = d3.extent(dataFiltered, ([x]) => x) as [
                number,
                number
            ];
            const yDomain = d3.extent(dataFiltered, ([, y]) => y) as [
                number,
                number
            ];
            const { xScale, yScale } = getScales(
                xDomain,
                yDomain,
                innerWidth,
                innerHeight
            );

            const line = d3
                .line<[number, number | null]>()
                .x((d) => xScale(d[0]))
                .y((d) => yScale(d[1]!))
                .defined((d) => d[1] !== null && d[1] !== undefined);

            chartG
                .append("path")
                .datum(data as SingleSeriesDatum[])
                .attr("fill", "none")
                .attr("stroke", colors[0])
                .attr("stroke-width", 2.5)
                .attr("d", line);

            chartG
                .append("g")
                .attr("transform", `translate(0,${innerHeight})`)
                .call(d3.axisBottom(xScale));
            chartG.append("g").call(d3.axisLeft(yScale));
        } else if (type === "multi" && nSeries > 0) {
            const allTimestamps = (data as MultiSeriesDatum[]).map(([x]) => x);
            const xDomain = d3.extent(allTimestamps) as [number, number];
            const allValues = seriesData
                .flat()
                .map(([, y]) => y)
                .filter((y) => y !== null && y !== undefined) as number[];
            const yDomain = d3.extent(allValues) as [number, number];
            const { xScale, yScale } = getScales(
                xDomain,
                yDomain,
                innerWidth,
                innerHeight
            );

            seriesData.forEach((series, i) => {
                const line = d3
                    .line<[number, number | null]>()
                    .x((d) => xScale(d[0]))
                    .y((d) => yScale(d[1]!))
                    .defined((d) => d[1] !== null && d[1] !== undefined);
                chartG
                    .append("path")
                    .datum(series)
                    .attr("fill", "none")
                    .attr("stroke", colors[i] || "gray")
                    .attr("stroke-width", 2.5)
                    .attr("d", line(series));
            });

            chartG
                .append("g")
                .attr("transform", `translate(0,${innerHeight})`)
                .call(d3.axisBottom(xScale));
            chartG.append("g").call(d3.axisLeft(yScale));
        }
    }, [data, type, width, height, colors]);

    return (
        <svg
            ref={svgRef}
            className="bg-white rounded shadow border border-gray-200 w-full"
            style={{ display: "block", width, height }}
        />
    );
};

export default Chart;
