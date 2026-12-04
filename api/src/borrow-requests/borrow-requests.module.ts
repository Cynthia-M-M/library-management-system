import { Module } from '@nestjs/common';
import {
  BorrowRequestsController,
  AdminBorrowRequestsController,
} from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';

@Module({
  controllers: [BorrowRequestsController, AdminBorrowRequestsController],
  providers: [BorrowRequestsService],
  exports: [BorrowRequestsService],
})
export class BorrowRequestsModule {}

