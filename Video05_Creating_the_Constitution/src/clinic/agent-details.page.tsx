import type { ReactElement } from 'react';
import { MainLayout } from '../main-layout';
import type { ClinicService } from './clinic.service';

type AgentDetails = Awaited<ReturnType<ClinicService['getAgentDetails']>>;

type AgentDetailsPageProps = {
  data: AgentDetails;
  csrfToken: string;
};

export function AgentDetailsPage({ data, csrfToken }: AgentDetailsPageProps): ReactElement {
  const { agent, ailments: agentAilments, therapies: agentTherapies } = data;

  return (
    <MainLayout title={`${agent.name} | AgentClinic`} authenticated csrfToken={csrfToken}>
      <div className="clinic-page">
        <a className="text-link" href="/dashboard#agents">← Back to dashboard</a>
        <section className="clinic-card" aria-labelledby="agent-title">
          <p className="welcome__eyebrow">Agent record</p>
          <div className="section-heading">
            <div>
              <h1 id="agent-title">{agent.name}</h1>
              <p className="clinic-muted">{agent.model}</p>
            </div>
            <span className={`status-badge status-badge--${agent.status}`}>{agent.status}</span>
          </div>
          {agent.notes ? <p>{agent.notes}</p> : <p className="clinic-muted">No notes recorded.</p>}
          <form action={`/agents/${agent.id}/status`} method="post" className="inline-form">
            <input type="hidden" name="_csrf" value={csrfToken} />
            <label htmlFor="agent-status">Agent status</label>
            <select id="agent-status" name="status" defaultValue={agent.status}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="button-secondary" type="submit">Update status</button>
          </form>
        </section>

        <section className="clinic-section" aria-labelledby="agent-ailments-title">
          <h2 id="agent-ailments-title">Ailment history</h2>
          {agentAilments.length === 0 ? (
            <p className="empty-state">No ailments recorded for this agent.</p>
          ) : (
            <div className="record-list">
              {agentAilments.map((ailment) => (
                <article className="record-card record-card--stack" key={ailment.id}>
                  <div className="record-card__content">
                    <div>
                      <h3>{ailment.title}</h3>
                      <p>{ailment.description || 'No additional notes.'}</p>
                    </div>
                    <span className={`status-badge status-badge--${ailment.status}`}>{ailment.status}</span>
                  </div>
                  <form action={`/ailments/${ailment.id}/status`} method="post" className="inline-form">
                    <input type="hidden" name="_csrf" value={csrfToken} />
                    <label className="visually-hidden" htmlFor={`ailment-status-${ailment.id}`}>
                      Status for {ailment.title}
                    </label>
                    <select id={`ailment-status-${ailment.id}`} name="status" defaultValue={ailment.status}>
                      <option value="open">Open</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button className="button-secondary" type="submit">Update status</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="clinic-section" aria-labelledby="agent-therapies-title">
          <h2 id="agent-therapies-title">Associated therapies</h2>
          {agentTherapies.length === 0 ? (
            <p className="empty-state">No therapies associated with this agent.</p>
          ) : (
            <div className="record-list">
              {agentTherapies.map((therapy) => (
                <article className="record-card" key={therapy.id}>
                  <div>
                    <h3>{therapy.name}</h3>
                    <p>{therapy.description || 'No description provided.'}</p>
                  </div>
                  <span className={`status-badge status-badge--${therapy.status}`}>{therapy.status}</span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
