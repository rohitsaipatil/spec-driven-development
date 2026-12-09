import { DatabaseService } from './database.service';

async function main(): Promise<void> {
  const database = new DatabaseService();
  try {
    await database.initialize();
  } finally {
    database.onModuleDestroy();
  }
}

main().catch((error: unknown) => {
  console.error('Database migration failed:', error);
  process.exitCode = 1;
});
