import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsInt({ message: 'bookId must be an integer' })
  @Min(1, { message: 'bookId must be a positive integer' })
  bookId: number;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate must be a valid ISO date string' })
  dueDate?: string;
}

