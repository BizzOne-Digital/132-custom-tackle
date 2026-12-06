import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RESOURCE_MAP } from "@/config/admin-resources";
import { ResourceList } from "@/components/admin/ResourceList";
export default async function Page({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params; if (!RESOURCE_MAP[resource]) notFound();
  return <Suspense><ResourceList resourceKey={resource} /></Suspense>;
}
