import type { ReactElement, ReactNode } from 'react';

type MainContentProps = {
  children: ReactNode;
  className?: string;
};

export function MainContent({ children, className }: MainContentProps): ReactElement {
  const classes = className ? `site-main ${className}` : 'site-main';
  return <main className={classes}>{children}</main>;
}
