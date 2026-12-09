import type { ReactElement } from 'react';

export function SiteHeader(): ReactElement {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="/" aria-label="AgentClinic home">
        <span className="site-header__mark" aria-hidden="true">
          +
        </span>
        <span>AgentClinic</span>
      </a>
    </header>
  );
}
