"use client";

import { useEffect, useState, useRef } from "react";
import React from "react";
import * as d3 from "d3";

// Why: D3 injects x, y, vx, etc. at runtime. Extending d3.SimulationNodeDatum tells TS that those fields may exist.
interface Node extends d3.SimulationNodeDatum {
  id: string;
  role?: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  type?: string;
}

interface GraphData {
  nodes: Node[];
  links: Link[];
}
export default function GraphVisualizer() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [data, setData] = useState({ nodes: [], links: [] } as {
    nodes: any[];
    links: any[];
  });
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/get-graph");
        const json = await res.json();
        // assume json = { nodes: [...], links: [...] }
        setData(json as GraphData);
      } catch (err) {
        console.error("Failed to fetch graph:", err);
      }
    })();
  }, []);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;
    // w,h of
    const width = 1200;
    const height = 800;
    // d3 ko access diya
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // clear previous content

    // Without types, TS doesn’t know what a node and links look like, so autocomplete/validation breaks.
    const simulation = d3
      .forceSimulation<Node, Link>(data.nodes) // why these parameters
      .force(
        // creates spring between nodes rubber like behaviour
        "link",
        d3
          .forceLink<Node, Link>(data.links)
          .id((d) => d.id)
          .distance(120)
      )
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg
      .append("g")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(data.links)
      .join("line")
      .attr("stroke-width", 2);

    const dragBehavior = d3
      .drag<SVGCircleElement, Node>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      }) as any;

    const node = svg
      .append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .selectAll("circle")
      .data(data.nodes)
      .join("circle")
      .attr("r", 18)
      .attr("fill", (d) => (d.role === "PM" ? "red" : "steelblue"))
      .call(dragBehavior);

    // tooltip
    node.append("title").text((d) => {
      return `ID: ${d.id}
Role: ${d.role ?? "N/A"}
Other: ${d.otherProperty ?? "N/A"}`;
    });

    link.append("title").text((d) => {
        const src = typeof d.source === "object" ? d.source.id : d.source;
        const tgt = typeof d.target === "object" ? d.target.id : d.target;
        return `Source: ${src}
Target: ${tgt}
Type: ${d.type ?? "N/A"}
Date: ${d.date ?? "N/A"}
Description: ${d.description ?? "N/A"}`;
    })
    simulation.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as Node).x!)
        .attr("y1", (d) => (d.source as Node).y!)
        .attr("x2", (d) => (d.target as Node).x!)
        .attr("y2", (d) => (d.target as Node).y!);

      node.attr("cx", (d) => d.x!).attr("cy", (d) => d.y!);
    });

    return () => {
      simulation.stop();
    };
  }, [data]);
  return <svg ref={svgRef} width={800} height={600} />;
}
