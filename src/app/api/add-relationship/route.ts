import { NextResponse } from "next/server";
import driver from "@/lib/neo4j";



export async function POST(req: Request){
    const body = await req.json();
      const {
        sourceName,
        sourceRole,
        targetName,
        targetRole,
        type,
        date,
        description,
        sourceUrl,
      } = body;

      const session = driver.session(); // temporary database session, allows us to run queries
    console.log("Mock add relationship", body);
    try {
      // Create nodes and relationship
      const result = await session.run(
        `
      MERGE (a:Person {name: $sourceName})
      SET a.role = $sourceRole
      MERGE (b:Person {name: $targetName})
      SET b.role = $targetRole
      MERGE (a)-[r:${type}]->(b)
      SET r.date = $date, r.description = $description, r.sourceUrl = $sourceUrl
      RETURN a, r, b
      `,
        {
          sourceName,
          sourceRole,
          targetName,
          targetRole,
          date,
          description,
          sourceUrl,
        }
      );

      return NextResponse.json({
        success: true,
        data: result.records.map((r) => r.toObject()),
      });
    } catch (err) {
      console.error(err);
      return NextResponse.json({ success: false, error: err }, { status: 500 });
    } finally {
      await session.close();
    }
}