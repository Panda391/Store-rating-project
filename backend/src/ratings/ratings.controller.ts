import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../entities/user.entity';
import { IsNumber, Min, Max } from 'class-validator';

export class SubmitRatingDto {
  @IsNumber()
  storeId: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;
}

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post()
  @Roles(UserRole.USER)
  submit(@Request() req, @Body() dto: SubmitRatingDto) {
    return this.ratingsService.submitOrUpdate(req.user.id, dto.storeId, dto.rating);
  }
}
