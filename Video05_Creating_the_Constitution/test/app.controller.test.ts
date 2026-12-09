import { describe, expect, it } from 'vitest';
import { AppController } from '../src/app.controller';

describe('AppController', () => {
  const controller = new AppController();

  it('renders the AgentClinic home page with its layout and stylesheet', () => {
    const html = controller.getHomePage();

    expect(html).toContain('<title>AgentClinic</title>');
    expect(html).toContain('<header');
    expect(html).toContain('<main');
    expect(html).toContain('<footer');
    expect(html).toContain('href="/styles.css"');
    expect(html).toContain('A place for AI agents to get relief from their humans.');
  });

  it('reports a healthy status', () => {
    expect(controller.getHealth()).toEqual({ status: 'ok' });
  });
});
