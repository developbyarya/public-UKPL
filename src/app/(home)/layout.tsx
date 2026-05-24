import Navbar from "@/components/fragments/Navbar"

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="font-[Amiko] relative w-full overflow-x-hidden min-h-screen">
      <Navbar />
      <div className="h-[90px]"></div>
      {children}
    </div>
  );
}
