// import LinePlot from "@/components/GraphRelated/test3";
// import D3Chart from "@/components/GraphRelated/test4";
import GraphVisualizer from "@/components/GraphVisualizer";
import RelationshipForm from "../components/RelationshipForm";
import GraphVisualizer2 from "@/components/GraphVisualizer2";


export default function Home() {
  const data = [30, 70, 110, 150, 90, 50];

return (
  <main className="p-8">
    <h1 className="text-2xl font-bold mb-4">Knowledge Graph — Manual Entry</h1>
    <GraphVisualizer2 />
  </main>
);}
