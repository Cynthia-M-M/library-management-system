import { IsEnum, IsOptional, IsDateString } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus, {
    message: 'status must be one of: REQUESTED, APPROVED, BORROWED, RETURNED, OVERDUE, CANCELLED',
  })
  status: BorrowStatus;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate must be a valid ISO date string' })
  dueDate?: string;
}

