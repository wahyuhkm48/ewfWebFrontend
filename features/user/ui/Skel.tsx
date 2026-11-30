export default function Skel({ className = "" }: Readonly<{ className?: string }>) {
  return <div className={`rounded bg-slate-100 ${className}`} />;
}