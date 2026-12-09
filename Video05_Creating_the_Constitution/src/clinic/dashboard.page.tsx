import type { ReactElement } from 'react';
import { MainLayout } from '../main-layout';
import type { ClinicService } from './clinic.service';

type DashboardData = Awaited<ReturnType<ClinicService['getDashboard']>>;

type DashboardPageProps = {
  data: DashboardData;
  csrfToken: string;
};

function CsrfField({ token }: { token: string }): ReactElement {
  return <input type="hidden" name="_csrf" value={token} />;
}

export function DashboardPage({ data, csrfToken }: DashboardPageProps): ReactElement {
  const activeAgents = data.agents.filter((agent) => agent.status === 'active');
  const activeTherapies = data.therapies.filter((therapy) => therapy.status === 'active');

  return (
    <MainLayout title="Staff dashboard | AgentClinic" authenticated csrfToken={csrfToken}>
      <div className="clinic-page">
        <section className="dashboard-intro" aria-labelledby="dashboard-title">
          <p className="welcome__eyebrow">Staff dashboard</p>
          <h1 id="dashboard-title">Clinic overview</h1>
          <p className="clinic-muted">Review agent care and keep upcoming visits on track.</p>
        </section>

        <nav className="dashboard-nav" aria-label="Clinic workflows">
          <a href="#agents">Agents</a>
          <a href="#ailments">Ailments</a>
          <a href="#therapies">Therapies</a>
          <a href="#appointments">Appointments</a>
        </nav>

        <section className="metric-grid" aria-label="Clinic summary">
          <article className="metric-card">
            <span>Agents</span>
            <strong>{data.counts.activeAgents}<small> active</small></strong>
            <p>{data.counts.agents} total</p>
          </article>
          <article className="metric-card">
            <span>Open ailments</span>
            <strong>{data.counts.openAilments}</strong>
            <p>Need review</p>
          </article>
          <article className="metric-card">
            <span>Therapies</span>
            <strong>{data.counts.activeTherapies}</strong>
            <p>Active options</p>
          </article>
          <article className="metric-card">
            <span>Upcoming visits</span>
            <strong>{data.counts.upcomingAppointments}</strong>
            <p>Next five scheduled</p>
          </article>
        </section>

        <section className="clinic-section" aria-labelledby="upcoming-title">
          <div className="section-heading">
            <div>
              <p className="welcome__eyebrow">Schedule</p>
              <h2 id="upcoming-title">Upcoming appointments</h2>
            </div>
            <a className="text-link" href="#appointments">Manage appointments</a>
          </div>
          {data.upcomingAppointments.length === 0 ? (
            <p className="empty-state">No upcoming appointments are scheduled.</p>
          ) : (
            <div className="record-list">
              {data.upcomingAppointments.map((appointment) => (
                <article className="record-card" key={appointment.id}>
                  <div>
                    <h3>{appointment.agentName}</h3>
                    <p>{appointment.therapyName}</p>
                  </div>
                  <time dateTime={appointment.scheduledAt}>
                    {new Intl.DateTimeFormat('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                      timeZone: 'Asia/Kolkata',
                    }).format(new Date(appointment.scheduledAt))}
                  </time>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="clinic-section" id="agents" aria-labelledby="agents-title">
          <div className="section-heading">
            <div>
              <p className="welcome__eyebrow">Care records</p>
              <h2 id="agents-title">Agents</h2>
            </div>
          </div>
          <form action="/agents" method="post" className="clinic-form form-grid">
            <CsrfField token={csrfToken} />
            <label>
              Agent name
              <input name="name" maxLength={100} required />
            </label>
            <label>
              Model
              <input name="model" maxLength={100} required />
            </label>
            <label className="form-grid__wide">
              Notes
              <textarea name="notes" maxLength={2000} rows={2} />
            </label>
            <button type="submit">Add agent</button>
          </form>
          {data.agents.length === 0 ? (
            <p className="empty-state">No agents yet. Add the first clinic record above.</p>
          ) : (
            <div className="record-list">
              {data.agents.map((agent) => (
                <article className="record-card record-card--stack" key={agent.id}>
                  <div className="record-card__content">
                    <div>
                      <h3><a href={`/agents/${agent.id}`}>{agent.name}</a></h3>
                      <p>{agent.model}{agent.notes ? ` · ${agent.notes}` : ''}</p>
                    </div>
                    <span className={`status-badge status-badge--${agent.status}`}>{agent.status}</span>
                  </div>
                  <form action={`/agents/${agent.id}/status`} method="post" className="inline-form">
                    <CsrfField token={csrfToken} />
                    <label className="visually-hidden" htmlFor={`agent-status-${agent.id}`}>
                      Status for {agent.name}
                    </label>
                    <select id={`agent-status-${agent.id}`} name="status" defaultValue={agent.status}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <button className="button-secondary" type="submit">Update status</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="clinic-section" id="ailments" aria-labelledby="ailments-title">
          <div className="section-heading">
            <div>
              <p className="welcome__eyebrow">Care records</p>
              <h2 id="ailments-title">Ailments</h2>
            </div>
          </div>
          {activeAgents.length === 0 ? (
            <p className="empty-state">Add or activate an agent before recording an ailment.</p>
          ) : (
            <form action="/ailments" method="post" className="clinic-form form-grid">
              <CsrfField token={csrfToken} />
              <label>
                Agent
                <select name="agentId" required defaultValue="">
                  <option value="" disabled>Select an agent</option>
                  {activeAgents.map((agent) => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Ailment
                <input name="title" maxLength={120} required />
              </label>
              <label className="form-grid__wide">
                Notes
                <textarea name="description" maxLength={2000} rows={2} />
              </label>
              <button type="submit">Record ailment</button>
            </form>
          )}
          {data.ailments.length === 0 ? (
            <p className="empty-state">No ailments have been recorded.</p>
          ) : (
            <div className="record-list">
              {data.ailments.map((ailment) => (
                <article className="record-card record-card--stack" key={ailment.id}>
                  <div className="record-card__content">
                    <div>
                      <h3>{ailment.title}</h3>
                      <p>{ailment.agentName}{ailment.description ? ` · ${ailment.description}` : ''}</p>
                    </div>
                    <span className={`status-badge status-badge--${ailment.status}`}>{ailment.status}</span>
                  </div>
                  <form action={`/ailments/${ailment.id}/status`} method="post" className="inline-form">
                    <CsrfField token={csrfToken} />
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

        <section className="clinic-section" id="therapies" aria-labelledby="therapies-title">
          <div className="section-heading">
            <div>
              <p className="welcome__eyebrow">Care options</p>
              <h2 id="therapies-title">Therapies</h2>
            </div>
          </div>
          <form action="/therapies" method="post" className="clinic-form form-grid">
            <CsrfField token={csrfToken} />
            <label>
              Therapy name
              <input name="name" maxLength={120} required />
            </label>
            <label className="form-grid__wide">
              Description
              <textarea name="description" maxLength={2000} rows={2} />
            </label>
            <fieldset>
              <legend>Associated agents</legend>
              {activeAgents.length === 0 ? <p className="clinic-muted">No active agents.</p> : null}
              {activeAgents.map((agent) => (
                <label className="checkbox-option" key={agent.id}>
                  <input type="checkbox" name="agentIds" value={agent.id} />
                  {agent.name}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Associated ailments</legend>
              {data.ailments.length === 0 ? <p className="clinic-muted">No ailments recorded.</p> : null}
              {data.ailments.map((ailment) => (
                <label className="checkbox-option" key={ailment.id}>
                  <input type="checkbox" name="ailmentIds" value={ailment.id} />
                  {ailment.agentName}: {ailment.title}
                </label>
              ))}
            </fieldset>
            <button type="submit">Add therapy</button>
          </form>
          {data.therapies.length === 0 ? (
            <p className="empty-state">No therapies yet.</p>
          ) : (
            <div className="record-list">
              {data.therapies.map((therapy) => (
                <article className="record-card record-card--stack" key={therapy.id}>
                  <div className="record-card__content">
                    <div>
                      <h3>{therapy.name}</h3>
                      <p>{therapy.description || 'No description provided.'}</p>
                      <p className="clinic-muted">
                        Agents: {therapy.agents.map((agent) => agent.agentName).join(', ') || 'None'}
                        {' · '}
                        Ailments: {therapy.ailments.map((ailment) => ailment.ailmentTitle).join(', ') || 'None'}
                      </p>
                    </div>
                    <span className={`status-badge status-badge--${therapy.status}`}>{therapy.status}</span>
                  </div>
                  <form action={`/therapies/${therapy.id}/status`} method="post" className="inline-form">
                    <CsrfField token={csrfToken} />
                    <label className="visually-hidden" htmlFor={`therapy-status-${therapy.id}`}>
                      Status for {therapy.name}
                    </label>
                    <select id={`therapy-status-${therapy.id}`} name="status" defaultValue={therapy.status}>
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button className="button-secondary" type="submit">Update status</button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="clinic-section" id="appointments" aria-labelledby="appointments-title">
          <div className="section-heading">
            <div>
              <p className="welcome__eyebrow">Schedule</p>
              <h2 id="appointments-title">Appointments</h2>
              <p className="clinic-muted">30-minute visits · displayed in Asia/Kolkata time.</p>
            </div>
          </div>
          {activeAgents.length === 0 || activeTherapies.length === 0 ? (
            <p className="empty-state">An active agent and therapy are needed to schedule a visit.</p>
          ) : (
            <form action="/appointments" method="post" className="clinic-form form-grid">
              <CsrfField token={csrfToken} />
              <label>
                Agent
                <select name="agentId" required defaultValue="">
                  <option value="" disabled>Select an agent</option>
                  {activeAgents.map((agent) => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Therapy
                <select name="therapyId" required defaultValue="">
                  <option value="" disabled>Select a therapy</option>
                  {activeTherapies.map((therapy) => (
                    <option key={therapy.id} value={therapy.id}>{therapy.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Start time (Asia/Kolkata)
                <input name="scheduledLocal" type="datetime-local" required />
              </label>
              <button type="submit">Schedule appointment</button>
            </form>
          )}
          {data.appointments.length === 0 ? (
            <p className="empty-state">No appointments yet.</p>
          ) : (
            <div className="record-list">
              {data.appointments.map((appointment) => (
                <article className="record-card record-card--stack" key={appointment.id}>
                  <div className="record-card__content">
                    <div>
                      <h3>{appointment.agentName} · {appointment.therapyName}</h3>
                      <time dateTime={appointment.scheduledAt}>
                        {new Intl.DateTimeFormat('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                          timeZone: 'Asia/Kolkata',
                        }).format(new Date(appointment.scheduledAt))}
                      </time>
                    </div>
                    <span className={`status-badge status-badge--${appointment.status}`}>
                      {appointment.status}
                    </span>
                  </div>
                  {appointment.status === 'scheduled' ? (
                    <form
                      action={`/appointments/${appointment.id}/status`}
                      method="post"
                      className="inline-form"
                    >
                      <CsrfField token={csrfToken} />
                      <label className="visually-hidden" htmlFor={`appointment-status-${appointment.id}`}>
                        Update appointment for {appointment.agentName}
                      </label>
                      <select id={`appointment-status-${appointment.id}`} name="status" defaultValue="">
                        <option value="" disabled>Choose an update</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button className="button-secondary" type="submit">Update</button>
                    </form>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}
