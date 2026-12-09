import { BadRequestException } from '@nestjs/common';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ClinicService, formatClinicDateTime, parseClinicDateTime } from '../src/clinic/clinic.service';
import { DatabaseService } from '../src/database/database.service';

describe('ClinicService', () => {
  const previousDatabaseFile = process.env.DATABASE_FILE;
  const temporaryDirectory = mkdtempSync(join(tmpdir(), 'agentclinic-service-'));
  let database: DatabaseService;
  let clinic: ClinicService;

  beforeAll(async () => {
    process.env.DATABASE_FILE = ':memory:';
    database = new DatabaseService();
    await database.initialize();
    clinic = new ClinicService(database);
  });

  afterAll(() => {
    database.onModuleDestroy();
    if (previousDatabaseFile === undefined) {
      delete process.env.DATABASE_FILE;
    } else {
      process.env.DATABASE_FILE = previousDatabaseFile;
    }
    rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  it('rejects incomplete agent records', async () => {
    await expect(
      clinic.createAgent({ name: '  ', model: 'Demo model', notes: '' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('persists agent, ailment, therapy, and association workflows', async () => {
    await clinic.createAgent({ name: 'Workflow Agent', model: 'Demo model', notes: '' });
    const dashboard = await clinic.getDashboard();
    const agent = dashboard.agents.find((item) => item.name === 'Workflow Agent');
    expect(agent).toBeDefined();
    if (!agent) {
      throw new Error('Expected the workflow agent to be persisted.');
    }

    await clinic.createAilment({
      agentId: agent.id,
      title: 'Workflow ailment',
      description: 'A focused test record.',
    });
    const updatedDashboard = await clinic.getDashboard();
    const ailment = updatedDashboard.ailments.find((item) => item.title === 'Workflow ailment');
    expect(ailment?.agentName).toBe('Workflow Agent');
    if (!ailment) {
      throw new Error('Expected the workflow ailment to be persisted.');
    }

    await clinic.createTherapy({
      name: 'Workflow therapy',
      description: 'Test association.',
      agentIds: agent.id,
      ailmentIds: ailment.id,
    });
    const finalDashboard = await clinic.getDashboard();
    const therapy = finalDashboard.therapies.find((item) => item.name === 'Workflow therapy');
    expect(therapy?.agents.map((item) => item.agentName)).toContain('Workflow Agent');
    expect(therapy?.ailments.map((item) => item.ailmentTitle)).toContain('Workflow ailment');
  });

  it('prevents same-agent overlaps, allows different agents, and releases cancelled slots', async () => {
    await clinic.createAgent({ name: 'Booking Agent One', model: 'Demo model', notes: '' });
    await clinic.createAgent({ name: 'Booking Agent Two', model: 'Demo model', notes: '' });
    await clinic.createTherapy({
      name: 'Booking therapy',
      description: '',
      agentIds: [],
      ailmentIds: [],
    });
    const dashboard = await clinic.getDashboard();
    const agentOne = dashboard.agents.find((item) => item.name === 'Booking Agent One');
    const agentTwo = dashboard.agents.find((item) => item.name === 'Booking Agent Two');
    const therapy = dashboard.therapies.find((item) => item.name === 'Booking therapy');
    if (!agentOne || !agentTwo || !therapy) {
      throw new Error('Expected booking records to be persisted.');
    }

    const localStart = nextClinicTime();
    await clinic.createAppointment({
      agentId: agentOne.id,
      therapyId: therapy.id,
      scheduledLocal: localStart,
    });

    await expect(
      clinic.createAppointment({
        agentId: agentOne.id,
        therapyId: therapy.id,
        scheduledLocal: addClinicMinutes(localStart, 15),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    await clinic.createAppointment({
      agentId: agentTwo.id,
      therapyId: therapy.id,
      scheduledLocal: localStart,
    });

    const appointments = (await clinic.getDashboard()).appointments;
    const firstAgentAppointment = appointments.find((item) => item.agentId === agentOne.id);
    if (!firstAgentAppointment) {
      throw new Error('Expected the first appointment to be persisted.');
    }
    expect(firstAgentAppointment.agentName).toBe('Booking Agent One');
    expect(firstAgentAppointment.therapyName).toBe('Booking therapy');
    expect(firstAgentAppointment.scheduledAt).toMatch(/Z$/);
    await clinic.setAppointmentStatus(firstAgentAppointment.id, 'cancelled');
    await clinic.createAppointment({
      agentId: agentOne.id,
      therapyId: therapy.id,
      scheduledLocal: localStart,
    });
  });

  it('converts clinic-local appointment times to and from UTC and rejects invalid dates', () => {
    expect(parseClinicDateTime('2030-01-02T09:00').toISOString()).toBe('2030-01-02T03:30:00.000Z');
    expect(formatClinicDateTime('2030-01-02T03:30:00.000Z')).toBe('2030-01-02T09:00');
    expect(() => parseClinicDateTime('2030-02-30T09:00')).toThrow(BadRequestException);
  });

  it('reopens the same database file with persisted records and safely reruns seed data', async () => {
    const databasePath = join(temporaryDirectory, 'persistent.sqlite');
    process.env.DATABASE_FILE = databasePath;
    let activeDatabase: DatabaseService | undefined;
    try {
      activeDatabase = new DatabaseService();
      await activeDatabase.initialize();
      const firstClinic = new ClinicService(activeDatabase);
      await firstClinic.createAgent({ name: 'Persistent Agent', model: 'Demo model', notes: '' });
      activeDatabase.onModuleDestroy();
      activeDatabase = undefined;

      activeDatabase = new DatabaseService();
      await activeDatabase.initialize();
      const reopenedClinic = new ClinicService(activeDatabase);
      expect((await reopenedClinic.getDashboard()).agents.map((agent) => agent.name))
        .toContain('Persistent Agent');
      await activeDatabase.seed();
      await activeDatabase.seed();
      const seededNames = (await reopenedClinic.getDashboard()).agents
        .filter((agent) => agent.id.startsWith('seed-agent-'))
        .map((agent) => agent.id);
      expect(new Set(seededNames).size).toBe(2);
    } finally {
      activeDatabase?.onModuleDestroy();
      process.env.DATABASE_FILE = ':memory:';
    }
  });
});

function nextClinicTime(): string {
  const clinicTime = new Date(Date.now() + 3 * 60 * 60 * 1000 + 330 * 60 * 1000);
  return clinicTime.toISOString().slice(0, 16);
}

function addClinicMinutes(value: string, minutes: number): string {
  const [date, time] = value.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute + minutes))
    .toISOString()
    .slice(0, 16);
}
