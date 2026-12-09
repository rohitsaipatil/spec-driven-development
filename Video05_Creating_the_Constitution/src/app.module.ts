import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { ClinicModule } from './clinic/clinic.module';

@Module({
  imports: [AuthModule, ClinicModule],
  controllers: [AppController],
})
export class AppModule {}
