import { PageHeader } from "@/components/layout/PageHeader";
import { UploadPanel } from "@/components/upload/UploadPanel";

export default function UploadPage() {
  return (
    <>
      <PageHeader eyebrow="Checklist Intake" title="Upload Checklist" />
      <UploadPanel />
    </>
  );
}
