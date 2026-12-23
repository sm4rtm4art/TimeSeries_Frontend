"use client";

import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import "d3-transition"; // patches selection.transition(); bundlers drop it from "d3"
import { useTheme } from "next-themes";
import { dateDomain, valueDomain } from "@/lib/chart-domains.ts";
import type { TimeSeriesData } from "@/types/charts.ts";

interface TimeSeriesChartProps {
  data: TimeSeriesData;
  title?: string;
  showLegend?: boolean;
}

interface DataPoint {
  date: Date;
  value: number;
}

export default function TimeSeriesChart(
  { data, title = "Time Series", showLegend = false }: TimeSeriesChartProps,
) {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  // `theme` can be "system"; `resolvedTheme` is always the theme on screen
  const { resolvedTheme: theme } = useTheme();

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    handleResize();
    globalThis.addEventListener("resize", handleResize);
    return () => globalThis.removeEventListener("resize", handleResize);
  }, []);

  // Create/update chart when data or dimensions change
  useEffect(() => {
    if (
      !data || !data.dates || !data.values || data.dates.length === 0 ||
      dimensions.width === 0
    ) return;

    // Convert string dates to Date objects
    const parsedData: DataPoint[] = data.dates.map((date, i) => ({
      date: new Date(date),
      value: data.values[i],
    }));

    // Missing values leave a gap in the line and have no dot or tooltip
    const observedData = parsedData.filter((d) => !Number.isNaN(d.value));

    // Clear previous chart
    d3.select(svgRef.current).selectAll("*").remove();

    // Set up margins and dimensions
    const margin = { top: 20, right: 30, bottom: 50, left: 50 };
    const width = dimensions.width - margin.left - margin.right;
    const height = dimensions.height - margin.top - margin.bottom;

    // Get colors based on theme
    const gridColor = theme === "dark" ? "#374151" : "#e5e7eb";
    const textColor = theme === "dark" ? "#e5e7eb" : "#374151";
    const lineColor = "#2563eb"; // blue-600
    const backgroundColor = theme === "dark" ? "#1f2937" : "#ffffff";

    // Create SVG
    const svg = d3
      .select(svgRef.current)
      .attr("width", dimensions.width)
      .attr("height", dimensions.height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Create scales
    const xScale = d3
      .scaleTime()
      .domain(dateDomain(parsedData.map((d) => d.date)))
      .range([0, width]);

    const yScale = d3
      .scaleLinear()
      .domain(valueDomain(parsedData.map((d) => d.value)))
      .range([height, 0]);

    // Create axes
    const xTickCount = Math.min(parsedData.length, width > 600 ? 10 : 5);
    const xAxis = d3
      .axisBottom<Date>(xScale)
      .ticks(xTickCount)
      .tickFormat(d3.timeFormat("%b %d"));

    const yAxis = d3.axisLeft(yScale).ticks(5);

    // Separate grid axes: tickSize() and tickFormat() modify the axis they are called on
    const xGrid = d3
      .axisBottom<Date>(xScale)
      .ticks(xTickCount)
      .tickSize(-height)
      .tickFormat(() => "");
    const yGrid = d3.axisLeft(yScale).ticks(5).tickSize(-width).tickFormat(() =>
      ""
    );

    // Add grid lines
    svg
      .append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${height})`)
      .call(xGrid)
      .selectAll("line")
      .attr("stroke", gridColor)
      .attr("stroke-opacity", 0.5);

    svg
      .append("g")
      .attr("class", "grid")
      .call(yGrid)
      .selectAll("line")
      .attr("stroke", gridColor)
      .attr("stroke-opacity", 0.5);

    // Add X axis
    svg
      .append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(xAxis)
      .selectAll("text")
      .style("text-anchor", "end")
      .attr("dx", "-.8em")
      .attr("dy", ".15em")
      .attr("transform", "rotate(-45)")
      .attr("font-size", "10px")
      .attr("fill", textColor);

    // Style X axis
    svg.selectAll(".x-axis path, .x-axis line").attr("stroke", textColor);

    // Add Y axis
    svg
      .append("g")
      .attr("class", "y-axis")
      .call(yAxis)
      .selectAll("text")
      .attr("font-size", "10px")
      .attr("fill", textColor);

    // Style Y axis
    svg.selectAll(".y-axis path, .y-axis line").attr("stroke", textColor);

    // Add axis labels
    svg
      .append("text")
      .attr("class", "x-label")
      .attr("text-anchor", "middle")
      .attr("x", width / 2)
      .attr("y", height + margin.bottom - 5)
      .attr("font-size", "12px")
      .attr("fill", textColor)
      .text("Date");

    svg
      .append("text")
      .attr("class", "y-label")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -margin.left + 15)
      .attr("font-size", "12px")
      .attr("fill", textColor)
      .text("Value");

    // Create line generator
    const line = d3
      .line<DataPoint>()
      .defined((d) => !Number.isNaN(d.value))
      .x((d) => xScale(d.date))
      .y((d) => yScale(d.value))
      .curve(d3.curveMonotoneX);

    // Add the line path with animation
    const path = svg
      .append("path")
      .datum(parsedData)
      .attr("fill", "none")
      .attr("stroke", lineColor)
      .attr("stroke-width", 2)
      .attr("d", line);

    // Animate the line
    const pathLength = path.node()?.getTotalLength() ?? 0;
    path
      .attr("stroke-dasharray", pathLength)
      .attr("stroke-dashoffset", pathLength)
      .transition()
      .duration(1000)
      .attr("stroke-dashoffset", 0);

    // Add dots
    svg
      .selectAll(".dot")
      .data(observedData)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", (d) => xScale(d.date))
      .attr("cy", (d) => yScale(d.value))
      .attr("r", 0)
      .attr("fill", lineColor)
      .transition()
      .delay((_d, i) => i * (1000 / observedData.length))
      .duration(300)
      .attr("r", 3);

    // Create tooltip
    const tooltip = d3
      .select(tooltipRef.current)
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", backgroundColor)
      .style("border", `1px solid ${gridColor}`)
      .style("border-radius", "4px")
      .style("padding", "8px")
      .style("box-shadow", "0 2px 4px rgba(0,0,0,0.1)")
      .style("font-size", "12px")
      .style("color", textColor)
      .style("pointer-events", "none")
      .style("z-index", "10");

    // Add hover interaction
    const hoverLine = svg
      .append("line")
      .attr("class", "hover-line")
      .attr("y1", 0)
      .attr("y2", height)
      .style("stroke", textColor)
      .style("stroke-width", 1)
      .style("stroke-dasharray", "3,3")
      .style("opacity", 0);

    const hoverCircle = svg
      .append("circle")
      .attr("class", "hover-circle")
      .attr("r", 5)
      .style("fill", lineColor)
      .style("stroke", backgroundColor)
      .style("stroke-width", 2)
      .style("opacity", 0);

    // Create Delaunay for better hover detection
    const delaunay = d3.Delaunay.from(
      observedData,
      (d) => xScale(d.date),
      (d) => yScale(d.value),
    );

    // Add invisible rect for mouse tracking
    svg
      .append("rect")
      .attr("width", width)
      .attr("height", height)
      .style("fill", "none")
      .style("pointer-events", "all")
      .on("mousemove", (event) => {
        const [mx, my] = d3.pointer(event);

        // Find the closest point using Delaunay triangulation
        const index = delaunay.find(mx, my);
        const d = observedData[index];

        if (d) {
          hoverLine.attr("x1", xScale(d.date)).attr("x2", xScale(d.date)).style(
            "opacity",
            1,
          );

          hoverCircle.attr("cx", xScale(d.date)).attr("cy", yScale(d.value))
            .style("opacity", 1);

          tooltip
            .style("visibility", "visible")
            .style("left", `${event.pageX + 10}px`)
            .style("top", `${event.pageY - 10}px`)
            .html(`
              <div>
                <strong>Date:</strong> ${d.date.toLocaleDateString()}
                <br />
                <strong>Value:</strong> ${d.value.toFixed(2)}
              </div>
            `);
        }
      })
      .on("mouseleave", () => {
        hoverLine.style("opacity", 0);
        hoverCircle.style("opacity", 0);
        tooltip.style("visibility", "hidden");
      });
  }, [data, dimensions, theme]);

  return (
    <div className="w-full h-full">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        {showLegend && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
              <span>Time Series</span>
            </div>
          </div>
        )}
      </div>
      <div
        ref={containerRef}
        className="w-full h-[calc(100%-30px)]"
        style={{ minHeight: "300px" }}
      >
        <svg ref={svgRef} width="100%" height="100%"></svg>
        <div ref={tooltipRef}></div>
      </div>
    </div>
  );
}
