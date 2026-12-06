import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CMS Admin Login | Ebrahim Amer',
  description: 'Administrator sign-in console for portfolio content management.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
