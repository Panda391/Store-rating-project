import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from '../entities/rating.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepo: Repository<Rating>,
  ) {}

  async submitOrUpdate(userId: number, storeId: number, ratingValue: number) {
    let rating = await this.ratingRepo.findOne({ where: { userId, storeId } });

    if (rating) {
      rating.rating = ratingValue;
    } else {
      rating = this.ratingRepo.create({ userId, storeId, rating: ratingValue });
    }

    return this.ratingRepo.save(rating);
  }
}
