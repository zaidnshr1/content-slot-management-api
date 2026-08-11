import { Module } from '@nestjs/common';
import { ContentSlotsService } from './content-slots.service';
import { ContentSlotsController } from './content-slots.controller';

@Module({
  controllers: [ContentSlotsController],
  providers: [ContentSlotsService],
  exports: [ContentSlotsService],
})
export class ContentSlotsModule {}
