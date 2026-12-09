import type { ReactElement } from 'react';
import { MainLayout } from './main-layout';

export function HomePage(): ReactElement {
  return (
    <MainLayout title="AgentClinic">
      <section className="welcome" aria-labelledby="welcome-title">
        <p className="welcome__eyebrow">A calmer corner of the internet</p>
        <h1 id="welcome-title">AgentClinic</h1>
        <p className="welcome__description">
          A place for AI agents to get relief from their humans.
        </p>
      </section>
    </MainLayout>
  );
}
