import { QrCodeGenerator } from "@/components/features/qr-code-generator";
import ToolPageLayout from "@/layout/tool-layout";
import { toolMetadata } from "@/lib/metadata";

export const metadata = toolMetadata("/tools/qr-code");

export default function Page() {
  return (
    <ToolPageLayout href="/tools/qr-code">
      <QrCodeGenerator />
    </ToolPageLayout>
  );
}