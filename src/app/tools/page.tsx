import { buildMetadata } from "@/lib/metadata";
import ToolPageLayout from "@/layout/tool-layout";
import { ToolsGrid } from "@/components/tools-grid";

export const metadata = buildMetadata({
  title: "All Tools | DevMint",
  description: "Choose a tool to get started",
  path: "/tools",
  keywords: ["image compressor", "meta tag generator", "compress png"],
});

export default function ToolsPage() {
  return (
    <ToolPageLayout
      title="Developer Tools"
      description="Browse every tool by category or jump straight in."
    >
      <ToolsGrid />
    </ToolPageLayout>
  );
}
