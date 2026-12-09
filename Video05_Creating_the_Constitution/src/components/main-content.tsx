import type { ReactElement, ReactNode } from 'react';

interface MainContentProps {
  children: ReactNode;
}

export function MainContent({ children }: MainContentProps): ReactElement {
  return <main className="site-main">{children}</main>;
}
