import Navbar from "@/components/shared/Navbar";

export default function PosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <Navbar />

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}