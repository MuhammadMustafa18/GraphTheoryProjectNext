import { NextResponse } from "next/server";
import driver from "@/lib/neo4j";

export async function GET() {
  console.log("Get-Graph Endpoint Reached");
  const session = driver.session();
  try {
    const result = await session.run(
      `
        MATCH p=()-[]->() RETURN p LIMIT 25;
        `
    );

    // store nodes in a map, declaring:
    const nodesMap = new Map<string, {id: string, role?: string}>();
    // store relations, declaring
    const links: { source: string; target: string; type: string }[] = [];

    // so like records it has?
    result.records.forEach((record)=>{
        const path = record.get("p");
        path.segments.forEach((seg: any) => {
          const a = seg.start;
          const b = seg.end;
          const rel = seg.relationship;

          // Add nodes
          if (!nodesMap.has(a.identity.toString())) {
            nodesMap.set(a.identity.toString(), {
              id: a.properties.name,
              role: a.properties.role,
            });
          }
          if (!nodesMap.has(b.identity.toString())) {
            nodesMap.set(b.identity.toString(), {
              id: b.properties.name,
              role: b.properties.role,
            });
          }

          // Add link
          links.push({
            source: a.properties.name,
            target: b.properties.name,
            type: rel.type,
          });
        });
    })

    return NextResponse.json({
      success: true,
      nodes: Array.from(nodesMap.values()),
      links,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false, error: error }, { status: 500 });
  } finally {
    await session.close();
  }
}
