import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { SupabaseModule } from './database/supabase.module';
import { MailModule } from './modules/mail/mail.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClientsModule } from './modules/clients/clients.module';
import { RateCardsModule } from './modules/rate-cards/rate-cards.module';
import { ContentSlotsModule } from './modules/content-slots/content-slots.module';
import { InvoicesModule } from './modules/invoices/invoices.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    SupabaseModule,
    MailModule,
    AuthModule,
    UsersModule,
    ClientsModule,
    RateCardsModule,
    ContentSlotsModule,
    InvoicesModule,
  ],
})
export class AppModule {}
