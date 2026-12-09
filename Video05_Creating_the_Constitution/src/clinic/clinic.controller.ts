import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AuthGuard } from '../auth/auth.guard';
import { AuthService } from '../auth/auth.service';
import { AgentDetailsPage } from './agent-details.page';
import { ClinicService } from './clinic.service';
import { DashboardPage } from './dashboard.page';

function renderPage(page: React.ReactElement): string {
  return `<!doctype html>${renderToStaticMarkup(page)}`;
}

@Controller()
@UseGuards(AuthGuard)
export class ClinicController {
  constructor(
    private readonly clinicService: ClinicService,
    private readonly authService: AuthService,
  ) {}

  @Get('dashboard')
  async getDashboard(@Req() request: Request, @Res() response: Response): Promise<void> {
    const session = this.authService.readSession(request.headers.cookie);
    if (!session) {
      throw new ForbiddenException('Your staff session has expired. Please sign in again.');
    }

    const data = await this.clinicService.getDashboard();
    response.type('html').send(renderPage(
      createElement(DashboardPage, { data, csrfToken: session.csrfToken }),
    ));
  }

  @Get('agents/:id')
  async getAgent(
    @Param('id') agentId: string,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    const session = this.authService.readSession(request.headers.cookie);
    if (!session) {
      throw new ForbiddenException('Your staff session has expired. Please sign in again.');
    }

    const data = await this.clinicService.getAgentDetails(agentId);
    response.type('html').send(renderPage(
      createElement(AgentDetailsPage, { data, csrfToken: session.csrfToken }),
    ));
  }

  @Post('agents')
  async createAgent(
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.createAgent({
      name: body.name,
      model: body.model,
      notes: body.notes,
    });
    response.redirect('/dashboard#agents');
  }

  @Post('agents/:id/status')
  async updateAgentStatus(
    @Param('id') agentId: string,
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.setAgentStatus(agentId, body.status);
    response.redirect(`/agents/${encodeURIComponent(agentId)}`);
  }

  @Post('ailments')
  async createAilment(
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.createAilment({
      agentId: body.agentId,
      title: body.title,
      description: body.description,
    });
    const agentId = typeof body.agentId === 'string' ? body.agentId : '';
    response.redirect(agentId ? `/agents/${encodeURIComponent(agentId)}` : '/dashboard#ailments');
  }

  @Post('ailments/:id/status')
  async updateAilmentStatus(
    @Param('id') ailmentId: string,
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.setAilmentStatus(ailmentId, body.status);
    response.redirect('/dashboard#ailments');
  }

  @Post('therapies')
  async createTherapy(
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.createTherapy({
      name: body.name,
      description: body.description,
      agentIds: body.agentIds,
      ailmentIds: body.ailmentIds,
    });
    response.redirect('/dashboard#therapies');
  }

  @Post('therapies/:id/status')
  async updateTherapyStatus(
    @Param('id') therapyId: string,
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.setTherapyStatus(therapyId, body.status);
    response.redirect('/dashboard#therapies');
  }

  @Post('appointments')
  async createAppointment(
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.createAppointment({
      agentId: body.agentId,
      therapyId: body.therapyId,
      scheduledLocal: body.scheduledLocal,
    });
    response.redirect('/dashboard#appointments');
  }

  @Post('appointments/:id/status')
  async updateAppointmentStatus(
    @Param('id') appointmentId: string,
    @Body() body: Record<string, unknown>,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    this.assertCsrf(request, body._csrf);
    await this.clinicService.setAppointmentStatus(appointmentId, body.status);
    response.redirect('/dashboard#appointments');
  }

  private assertCsrf(request: Request, candidate: unknown): void {
    const session = this.authService.readSession(request.headers.cookie);
    if (!this.authService.verifyCsrf(session, candidate)) {
      throw new ForbiddenException('Invalid or expired form token. Refresh the page and try again.');
    }
  }
}
