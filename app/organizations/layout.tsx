import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function OrganizationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">{children}</main>
    </div>
  );
}
