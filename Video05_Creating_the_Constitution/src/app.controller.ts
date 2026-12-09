import { Controller, Get, Header } from '@nestjs/common';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomePage } from './home.page';

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getHomePage(): string {
    return `<!doctype html>${renderToStaticMarkup(createElement(HomePage))}`;
  }

  @Get('health')
  getHealth(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
