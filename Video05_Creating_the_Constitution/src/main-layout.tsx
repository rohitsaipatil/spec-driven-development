import type { ReactElement, ReactNode } from 'react';
import { SiteFooter } from './components/site-footer';
import { SiteHeader } from './components/site-header';
import { MainContent } from './components/main-content';

type MainLayoutProps = {
  title: string;
  children: ReactNode;
  authenticated?: boolean;
  csrfToken?: string;
};

export function MainLayout({
  title,
  children,
  authenticated = false,
  csrfToken,
}: MainLayoutProps): ReactElement {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <div className="site-shell">
          <SiteHeader authenticated={authenticated} csrfToken={csrfToken} />
          <MainContent className={authenticated ? 'site-main--top' : undefined}>
            {children}
          </MainContent>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
