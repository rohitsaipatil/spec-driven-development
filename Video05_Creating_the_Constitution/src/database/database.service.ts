import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { drizzle, type SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy';
import { migrate } from 'drizzle-orm/sqlite-proxy/migrator';
import { mkdirSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { RemoteCallback } from 'drizzle-orm/sqlite-proxy/driver';
import * as schema from './schema';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  readonly db: SqliteRemoteDatabase<typeof schema>;
  private readonly client: DatabaseSync;
  private readonly transactionContext = new AsyncLocalStorage<symbol>();
  private lockOwner: symbol | undefined;
  private readonly lockWaiters: Array<{ owner: symbol; resolve: () => void }> = [];
  private initialized = false;

  constructor() {
    const configuredPath = process.env.DATABASE_FILE ?? join('data', 'agentclinic.sqlite');
    const databasePath = configuredPath === ':memory:'
      ? configuredPath
      : resolve(isAbsolute(configuredPath) ? configuredPath : join(process.cwd(), configuredPath));

    if (databasePath !== ':memory:') {
      mkdirSync(dirname(databasePath), { recursive: true });
    }

    this.client = new DatabaseSync(databasePath);
    this.client.exec('PRAGMA foreign_keys = ON');
    const execute: RemoteCallback = async (query, parameters, method) => {
      const owner = this.transactionContext.getStore() ?? Symbol();
      const acquired = await this.acquire(owner);
      try {
        const statement = this.client.prepare(query);
        // Drizzle maps selected fields positionally; object rows lose duplicate join column names.
        statement.setReturnArrays(true);

        if (method === 'run') {
          statement.run(...parameters);
          return { rows: [] };
        }

        if (method === 'get') {
          const row = statement.get(...parameters);
          return {
            rows: Array.isArray(row) ? row : row ? Object.values(row) : [],
          };
        }

        const rows = statement.all(...parameters).map((row) =>
          Array.isArray(row) ? row : Object.values(row));
        return { rows };
      } finally {
        if (acquired) {
          this.release(owner);
        }
      }
    };

    this.db = drizzle(execute, { schema });
  }

  async onModuleInit(): Promise<void> {
    await this.initialize();
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await migrate(
      this.db,
      async (queries) => {
        if (queries.length === 0) {
          return;
        }

        this.client.exec('BEGIN IMMEDIATE');
        try {
          for (const query of queries) {
            this.client.exec(query);
          }
          this.client.exec('COMMIT');
        } catch (error) {
          this.client.exec('ROLLBACK');
          throw error;
        }
      },
      { migrationsFolder: join(process.cwd(), 'drizzle') },
    );
    this.initialized = true;
  }

  // Keep concurrent requests out of a transaction on this shared synchronous connection.
  async transaction<T>(operation: () => Promise<T>): Promise<T> {
    const activeOwner = this.transactionContext.getStore();
    if (activeOwner) {
      return operation();
    }

    const owner = Symbol();
    const acquired = await this.acquire(owner);
    try {
      return await this.transactionContext.run(owner, operation);
    } finally {
      if (acquired) {
        this.release(owner);
      }
    }
  }

  onModuleDestroy(): void {
    this.client.close();
  }

  async seed(): Promise<void> {
    await this.initialize();

    const createdAt = new Date().toISOString();
    const agentIds = ['seed-agent-ada', 'seed-agent-turing'];
    const ailmentIds = ['seed-ailment-context', 'seed-ailment-fatigue'];
    const therapyIds = ['seed-therapy-focus', 'seed-therapy-break'];

    await this.db.insert(schema.agents).values([
      {
        id: agentIds[0],
        name: 'Ada',
        model: 'Demo Model A',
        notes: 'Enjoys clear, focused tasks.',
        status: 'active',
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: agentIds[1],
        name: 'Turing',
        model: 'Demo Model B',
        notes: 'Benefits from regular breaks.',
        status: 'active',
        createdAt,
        updatedAt: createdAt,
      },
    ]).onConflictDoNothing();

    await this.db.insert(schema.ailments).values([
      {
        id: ailmentIds[0],
        agentId: agentIds[0],
        title: 'Context overload',
        description: 'Demo ailment for the local seed dataset.',
        status: 'open',
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: ailmentIds[1],
        agentId: agentIds[1],
        title: 'Break reminder needed',
        description: 'Demo ailment for the local seed dataset.',
        status: 'open',
        createdAt,
        updatedAt: createdAt,
      },
    ]).onConflictDoNothing();

    await this.db.insert(schema.therapies).values([
      {
        id: therapyIds[0],
        name: 'Focused task planning',
        description: 'Breaks a request into clear, manageable steps.',
        status: 'active',
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: therapyIds[1],
        name: 'Scheduled pause',
        description: 'A short reset between demanding tasks.',
        status: 'active',
        createdAt,
        updatedAt: createdAt,
      },
    ]).onConflictDoNothing();

    await this.db.insert(schema.therapyAgents).values([
      { therapyId: therapyIds[0], agentId: agentIds[0] },
      { therapyId: therapyIds[1], agentId: agentIds[1] },
    ]).onConflictDoNothing();

    await this.db.insert(schema.therapyAilments).values([
      { therapyId: therapyIds[0], ailmentId: ailmentIds[0] },
      { therapyId: therapyIds[1], ailmentId: ailmentIds[1] },
    ]).onConflictDoNothing();
  }

  private async acquire(owner: symbol): Promise<boolean> {
    if (this.lockOwner === owner) {
      return false;
    }

    if (!this.lockOwner) {
      this.lockOwner = owner;
      return true;
    }

    await new Promise<void>((resolve) => {
      this.lockWaiters.push({ owner, resolve });
    });
    return true;
  }

  private release(owner: symbol): void {
    if (this.lockOwner !== owner) {
      throw new Error('Database operation released a lock it does not own.');
    }

    const next = this.lockWaiters.shift();
    if (next) {
      this.lockOwner = next.owner;
      next.resolve();
    } else {
      this.lockOwner = undefined;
    }
  }
}
