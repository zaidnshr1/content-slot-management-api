import { Module } from '@nestjs/common';
import { RateCardsService } from './rate-cards.service';
import { RateCardsController } from './rate-cards.controller';

@Module({
  controllers: [RateCardsController],
  providers: [RateCardsService],
  exports: [RateCardsService],
})
export class RateCardsModule {}
