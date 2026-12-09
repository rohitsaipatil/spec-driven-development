import type { ReactElement } from 'react';

type SiteHeaderProps = {
  authenticated: boolean;
  csrfToken?: string;
};

export function SiteHeader({ authenticated, csrfToken }: SiteHeaderProps): ReactElement {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="/" aria-label="AgentClinic home">
        <span className="site-header__mark" aria-hidden="true">
          +
        </span>
        <span>AgentClinic</span>
      </a>
      <nav className="site-nav" aria-label="Primary navigation">
        {authenticated ? (
          <>
            <a href="/dashboard">Dashboard</a>
            <form action="/logout" method="post">
              <input type="hidden" name="_csrf" value={csrfToken ?? ''} />
              <button className="site-nav__logout" type="submit">Sign out</button>
            </form>
          </>
        ) : (
          <a href="/login">Staff sign in</a>
        )}
      </nav>
    </header>
  );
}
