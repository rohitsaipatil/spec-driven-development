import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, gt, inArray, lt, ne } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import {
  agents,
  ailments,
  appointments,
  therapies,
  therapyAgents,
  therapyAilments,
} from '../database/schema';

export type AgentStatus = 'active' | 'inactive';
export type AilmentStatus = 'open' | 'resolved';
export type TherapyStatus = 'active' | 'archived';
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

const appointmentDurationMinutes = 30;
const clinicTimeZone = 'Asia/Kolkata';

function requiredText(value: unknown, label: string, maximumLength = 200): string {
  if (typeof value !== 'string') {
    throw new BadRequestException(`${label} is required.`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new BadRequestException(`${label} is required.`);
  }
  if (trimmed.length > maximumLength) {
    throw new BadRequestException(`${label} must be ${maximumLength} characters or fewer.`);
  }

  return trimmed;
}

function optionalText(value: unknown, label: string, maximumLength = 2000): string {
  if (value === undefined || value === null || value === '') {
    return '';
  }
  if (typeof value !== 'string' || value.length > maximumLength) {
    throw new BadRequestException(`${label} must be ${maximumLength} characters or fewer.`);
  }

  return value.trim();
}

function stringIds(value: unknown, label: string): string[] {
  if (value === undefined || value === null || value === '') {
    return [];
  }

  const values = Array.isArray(value) ? value : [value];
  const result: string[] = [];
  for (const item of values) {
    if (typeof item !== 'string' || item.length === 0) {
      throw new BadRequestException(`${label} contains an invalid selection.`);
    }
    result.push(item);
  }

  return [...new Set(result)];
}

export function parseClinicDateTime(value: unknown): Date {
  if (typeof value !== 'string') {
    throw new BadRequestException('Appointment time is required.');
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    throw new BadRequestException('Enter an appointment date and time.');
  }

  const [, yearValue, monthValue, dayValue, hourValue, minuteValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const hour = Number(hourValue);
  const minute = Number(minuteValue);
  const localDate = new Date(Date.UTC(year, month - 1, day, hour, minute));
  if (
    localDate.getUTCFullYear() !== year ||
    localDate.getUTCMonth() !== month - 1 ||
    localDate.getUTCDate() !== day ||
    localDate.getUTCHours() !== hour ||
    localDate.getUTCMinutes() !== minute
  ) {
    throw new BadRequestException('Enter a valid appointment date and time.');
  }

  const utcMillis = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute,
  ) - 330 * 60 * 1000;
  const scheduledAt = new Date(utcMillis);
  if (scheduledAt.getTime() <= Date.now()) {
    throw new BadRequestException('Appointments must be scheduled in the future.');
  }

  return scheduledAt;
}

export function formatClinicDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: clinicTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

@Injectable()
export class ClinicService {
  constructor(private readonly database: DatabaseService) {}

  async getDashboard() {
    const [agentRows, ailmentRows, therapyRows, appointmentRows] = await Promise.all([
      this.database.db.select().from(agents).orderBy(asc(agents.name)),
      this.database.db
        .select({
          id: ailments.id,
          agentId: ailments.agentId,
          agentName: agents.name,
          title: ailments.title,
          description: ailments.description,
          status: ailments.status,
          createdAt: ailments.createdAt,
        })
        .from(ailments)
        .innerJoin(agents, eq(ailments.agentId, agents.id))
        .orderBy(asc(ailments.createdAt)),
      this.database.db.select().from(therapies).orderBy(asc(therapies.name)),
      this.database.db
        .select({
          id: appointments.id,
          agentId: appointments.agentId,
          agentName: agents.name,
          therapyId: appointments.therapyId,
          therapyName: therapies.name,
          scheduledAt: appointments.scheduledAt,
          durationMinutes: appointments.durationMinutes,
          status: appointments.status,
        })
        .from(appointments)
        .innerJoin(agents, eq(appointments.agentId, agents.id))
        .innerJoin(therapies, eq(appointments.therapyId, therapies.id))
        .orderBy(asc(appointments.scheduledAt)),
    ]);

    const [agentLinks, ailmentLinks] = await Promise.all([
      this.database.db
        .select({
          therapyId: therapyAgents.therapyId,
          agentId: therapyAgents.agentId,
          agentName: agents.name,
        })
        .from(therapyAgents)
        .innerJoin(agents, eq(therapyAgents.agentId, agents.id)),
      this.database.db
        .select({
          therapyId: therapyAilments.therapyId,
          ailmentId: therapyAilments.ailmentId,
          ailmentTitle: ailments.title,
        })
        .from(therapyAilments)
        .innerJoin(ailments, eq(therapyAilments.ailmentId, ailments.id)),
    ]);

    const therapiesWithLinks = therapyRows.map((therapy) => ({
      ...therapy,
      agents: agentLinks.filter((link) => link.therapyId === therapy.id),
      ailments: ailmentLinks.filter((link) => link.therapyId === therapy.id),
    }));

    const now = new Date().toISOString();
    const upcomingAppointments = appointmentRows
      .filter((appointment) => appointment.status === 'scheduled' && appointment.scheduledAt >= now)
      .slice(0, 5);

    return {
      agents: agentRows,
      ailments: ailmentRows,
      therapies: therapiesWithLinks,
      appointments: appointmentRows,
      upcomingAppointments,
      counts: {
        agents: agentRows.length,
        activeAgents: agentRows.filter((agent) => agent.status === 'active').length,
        openAilments: ailmentRows.filter((ailment) => ailment.status === 'open').length,
        activeTherapies: therapyRows.filter((therapy) => therapy.status === 'active').length,
        upcomingAppointments: upcomingAppointments.length,
      },
    };
  }

  async getAgentDetails(agentId: string) {
    const [agent] = await this.database.db
      .select()
      .from(agents)
      .where(eq(agents.id, agentId))
      .limit(1);

    if (!agent) {
      throw new NotFoundException('Agent was not found.');
    }

    const [agentAilments, agentTherapies] = await Promise.all([
      this.database.db.select().from(ailments).where(eq(ailments.agentId, agentId)),
      this.database.db
        .select({
          id: therapies.id,
          name: therapies.name,
          description: therapies.description,
          status: therapies.status,
        })
        .from(therapyAgents)
        .innerJoin(therapies, eq(therapyAgents.therapyId, therapies.id))
        .where(eq(therapyAgents.agentId, agentId)),
    ]);

    return { agent, ailments: agentAilments, therapies: agentTherapies };
  }

  async createAgent(form: { name: unknown; model: unknown; notes: unknown }): Promise<void> {
    const now = new Date().toISOString();
    await this.database.db.insert(agents).values({
      id: randomUUID(),
      name: requiredText(form.name, 'Agent name', 100),
      model: requiredText(form.model, 'Agent model', 100),
      notes: optionalText(form.notes, 'Agent notes'),
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
  }

  async setAgentStatus(agentId: string, status: unknown): Promise<void> {
    if (status !== 'active' && status !== 'inactive') {
      throw new BadRequestException('Agent status must be active or inactive.');
    }
    await this.requireAgent(agentId);
    await this.database.db
      .update(agents)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(agents.id, agentId));
  }

  async createAilment(form: {
    agentId: unknown;
    title: unknown;
    description: unknown;
  }): Promise<void> {
    const agentId = requiredText(form.agentId, 'Agent');
    const agent = await this.requireAgent(agentId);
    if (agent.status !== 'active') {
      throw new BadRequestException('Ailments can only be recorded for active agents.');
    }

    const now = new Date().toISOString();
    await this.database.db.insert(ailments).values({
      id: randomUUID(),
      agentId,
      title: requiredText(form.title, 'Ailment title', 120),
      description: optionalText(form.description, 'Ailment description'),
      status: 'open',
      createdAt: now,
      updatedAt: now,
    });
  }

  async setAilmentStatus(ailmentId: string, status: unknown): Promise<void> {
    if (status !== 'open' && status !== 'resolved') {
      throw new BadRequestException('Ailment status must be open or resolved.');
    }
    const [ailment] = await this.database.db
      .select({ id: ailments.id })
      .from(ailments)
      .where(eq(ailments.id, ailmentId))
      .limit(1);
    if (!ailment) {
      throw new NotFoundException('Ailment was not found.');
    }

    await this.database.db
      .update(ailments)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(ailments.id, ailmentId));
  }

  async createTherapy(form: {
    name: unknown;
    description: unknown;
    agentIds: unknown;
    ailmentIds: unknown;
  }): Promise<void> {
    const name = requiredText(form.name, 'Therapy name', 120);
    const description = optionalText(form.description, 'Therapy description');
    const agentIds = stringIds(form.agentIds, 'Agent selection');
    const ailmentIds = stringIds(form.ailmentIds, 'Ailment selection');

    const now = new Date().toISOString();
    const therapyId = randomUUID();
    await this.database.transaction(() => this.database.db.transaction(async (transaction) => {
      if (agentIds.length > 0) {
        const selectedAgents = await transaction
          .select({ id: agents.id, status: agents.status })
          .from(agents)
          .where(inArray(agents.id, agentIds));
        if (selectedAgents.length !== agentIds.length || selectedAgents.some((agent) => agent.status !== 'active')) {
          throw new BadRequestException('Select only existing active agents for this therapy.');
        }
      }

      if (ailmentIds.length > 0) {
        const selectedAilments = await transaction
          .select({ id: ailments.id })
          .from(ailments)
          .where(inArray(ailments.id, ailmentIds));
        if (selectedAilments.length !== ailmentIds.length) {
          throw new BadRequestException('Select only existing ailments for this therapy.');
        }
      }

      await transaction.insert(therapies).values({
        id: therapyId,
        name,
        description,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });

      if (agentIds.length > 0) {
        await transaction.insert(therapyAgents).values(
          agentIds.map((agentId) => ({ therapyId, agentId })),
        );
      }

      if (ailmentIds.length > 0) {
        await transaction.insert(therapyAilments).values(
          ailmentIds.map((ailmentId) => ({ therapyId, ailmentId })),
        );
      }
    }));
  }

  async setTherapyStatus(therapyId: string, status: unknown): Promise<void> {
    if (status !== 'active' && status !== 'archived') {
      throw new BadRequestException('Therapy status must be active or archived.');
    }
    const [therapy] = await this.database.db
      .select({ id: therapies.id })
      .from(therapies)
      .where(eq(therapies.id, therapyId))
      .limit(1);
    if (!therapy) {
      throw new NotFoundException('Therapy was not found.');
    }

    await this.database.db
      .update(therapies)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(therapies.id, therapyId));
  }

  async createAppointment(form: {
    agentId: unknown;
    therapyId: unknown;
    scheduledLocal: unknown;
  }): Promise<void> {
    const agentId = requiredText(form.agentId, 'Agent');
    const therapyId = requiredText(form.therapyId, 'Therapy');
    const scheduledAt = parseClinicDateTime(form.scheduledLocal);
    const durationMillis = appointmentDurationMinutes * 60 * 1000;
    const earlierBoundary = new Date(scheduledAt.getTime() - durationMillis).toISOString();
    const laterBoundary = new Date(scheduledAt.getTime() + durationMillis).toISOString();
    const now = new Date().toISOString();
    await this.database.transaction(() => this.database.db.transaction(async (transaction) => {
      const [agent] = await transaction
        .select()
        .from(agents)
        .where(eq(agents.id, agentId))
        .limit(1);
      if (!agent) {
        throw new NotFoundException('Agent was not found.');
      }
      if (agent.status !== 'active') {
        throw new BadRequestException('Appointments can only be created for active agents.');
      }

      const [therapy] = await transaction
        .select()
        .from(therapies)
        .where(eq(therapies.id, therapyId))
        .limit(1);
      if (!therapy) {
        throw new NotFoundException('Therapy was not found.');
      }
      if (therapy.status !== 'active') {
        throw new BadRequestException('Archived therapies cannot be scheduled.');
      }

      const [conflict] = await transaction
        .select({ id: appointments.id })
        .from(appointments)
        .where(and(
          eq(appointments.agentId, agentId),
          ne(appointments.status, 'cancelled'),
          gt(appointments.scheduledAt, earlierBoundary),
          lt(appointments.scheduledAt, laterBoundary),
        ))
        .limit(1);

      if (conflict) {
        throw new BadRequestException('This agent already has an appointment that overlaps this time.');
      }

      await transaction.insert(appointments).values({
        id: randomUUID(),
        agentId,
        therapyId,
        scheduledAt: scheduledAt.toISOString(),
        durationMinutes: appointmentDurationMinutes,
        status: 'scheduled',
        createdAt: now,
        updatedAt: now,
      });
    }));
  }

  async setAppointmentStatus(appointmentId: string, status: unknown): Promise<void> {
    if (status !== 'completed' && status !== 'cancelled') {
      throw new BadRequestException('Appointment status must be completed or cancelled.');
    }
    await this.database.transaction(() => this.database.db.transaction(async (transaction) => {
      const [appointment] = await transaction
        .select()
        .from(appointments)
        .where(eq(appointments.id, appointmentId))
        .limit(1);
      if (!appointment) {
        throw new NotFoundException('Appointment was not found.');
      }
      if (appointment.status !== 'scheduled') {
        throw new BadRequestException('Only scheduled appointments can be completed or cancelled.');
      }
      if (status === 'completed' && new Date(appointment.scheduledAt).getTime() > Date.now()) {
        throw new BadRequestException('An appointment cannot be completed before its scheduled time.');
      }

      await transaction
        .update(appointments)
        .set({ status, updatedAt: new Date().toISOString() })
        .where(eq(appointments.id, appointmentId));
    }));
  }

  private async requireAgent(agentId: string) {
    const [agent] = await this.database.db
      .select()
      .from(agents)
      .where(eq(agents.id, agentId))
      .limit(1);
    if (!agent) {
      throw new NotFoundException('Agent was not found.');
    }
    return agent;
  }

  private async requireTherapy(therapyId: string) {
    const [therapy] = await this.database.db
      .select()
      .from(therapies)
      .where(eq(therapies.id, therapyId))
      .limit(1);
    if (!therapy) {
      throw new NotFoundException('Therapy was not found.');
    }
    return therapy;
  }
}
