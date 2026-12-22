import { YamlJsonConverter } from "@/components/features/yaml-json-converter";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/yaml-json");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/yaml-json">
      <YamlJsonConverter />
    </ToolPageLayout>
  );
}