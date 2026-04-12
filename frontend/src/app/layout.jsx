import './globals.css';
import { Toaster } from 'react-hot-toast';
import QueryProvider from '@/components/ui/QueryProvider';
import BottomNav from '@/components/ui/BottomNav';

export const metadata = {
  title: 'OutScore – Personalised Outing Planner',
  description: 'Rate restaurants & activities, get AI recommendations for couples, families, and singles.',
  themeColor: '#6d28d9',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <main className="pb-20 min-h-screen">{children}</main>
          <BottomNav />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#1e1b4b',
                color: '#fff',
                borderRadius: '12px',
                fontSize: '13px',
                fontFamily: 'var(--font-body)',
              },
              success: { iconTheme: { primary: '#8b5cf6', secondary: '#fff' } },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
