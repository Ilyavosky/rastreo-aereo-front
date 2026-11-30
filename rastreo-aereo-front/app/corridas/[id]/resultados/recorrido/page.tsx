import { Suspense } from "react";
import { PathView, ResultsSkeleton } from "@/features/results";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PathView key={id} id={id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
