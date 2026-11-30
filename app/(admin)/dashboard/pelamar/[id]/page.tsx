import PelamarDetail from "@/features/admin/pelamar/PelamarDetail";

export default async function Page({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <PelamarDetail id={id} />;
}