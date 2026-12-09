import { DatabaseService } from './database.service';

async function main(): Promise<void> {
  const database = new DatabaseService();
  try {
    await database.seed();
  } finally {
    database.onModuleDestroy();
  }
}

main().catch((error: unknown) => {
  console.error('Database seeding failed:', error);
  process.exitCode = 1;
});
