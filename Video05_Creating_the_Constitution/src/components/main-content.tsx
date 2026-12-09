import type { ReactElement, ReactNode } from 'react';

type MainContentProps = {
  children: ReactNode;
};

export function MainContent({ children }: MainContentProps): ReactElement {
  return <main className="site-main">{children}</main>;
}
