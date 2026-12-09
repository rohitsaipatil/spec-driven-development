import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { ClinicController } from './clinic.controller';
import { ClinicService } from './clinic.service';

@Module({
  imports: [AuthModule, DatabaseModule],
  controllers: [ClinicController],
  providers: [ClinicService],
})
export class ClinicModule {}
