import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('spaces')
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() request: { user: { userId: number } }, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(request.user.userId, dto);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() request: { user: { userId: number } }) {
    return this.bookingsService.findMine(request.user.userId);
  }
}
