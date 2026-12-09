import type { ReactElement } from 'react';
import { MainLayout } from '../main-layout';

type LoginPageProps = {
  error?: string;
  csrfToken: string;
};

export function LoginPage({ error, csrfToken }: LoginPageProps): ReactElement {
  return (
    <MainLayout title="Staff sign in | AgentClinic">
      <section className="clinic-card login-card" aria-labelledby="login-title">
        <p className="welcome__eyebrow">Staff access</p>
        <h1 id="login-title">Sign in to AgentClinic</h1>
        <p className="clinic-muted">Use the local staff password configured for this demo.</p>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <form action="/login" method="post" className="clinic-form">
          <input type="hidden" name="_loginCsrf" value={csrfToken} />
          <label htmlFor="password">Staff password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button type="submit">Sign in</button>
        </form>
      </section>
    </MainLayout>
  );
}
