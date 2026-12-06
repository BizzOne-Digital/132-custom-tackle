import { notFound } from "next/navigation";
import { RESOURCE_MAP } from "@/config/admin-resources";
import { ResourceForm } from "@/components/admin/ResourceForm";
export default async function Page({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params; if (!RESOURCE_MAP[resource]) notFound();
  return <ResourceForm resourceKey={resource} id={id} />;
}
