import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Store } from '../entities/store.entity';
import { Rating } from '../entities/rating.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storeRepo: Repository<Store>,
    @InjectRepository(Rating)
    private ratingRepo: Repository<Rating>,
  ) {}

  async create(data: { name: string; email: string; address: string; ownerId?: number }) {
    const store = this.storeRepo.create(data);
    return this.storeRepo.save(store);
  }

  async findAll(query: {
    name?: string;
    address?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    userId?: number;
  }) {
    const qb = this.storeRepo
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating');

    if (query.name) {
      qb.andWhere('store.name ILIKE :name', { name: `%${query.name}%` });
    }
    if (query.address) {
      qb.andWhere('store.address ILIKE :address', { address: `%${query.address}%` });
    }

    if (query.sortBy) {
      qb.orderBy(`store.${query.sortBy}`, query.sortOrder || 'ASC');
    } else {
      qb.orderBy('store.createdAt', 'DESC');
    }

    const stores = await qb.getMany();

    return stores.map((store) => {
      const avgRating =
        store.ratings && store.ratings.length > 0
          ? parseFloat(
              (store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length).toFixed(2),
            )
          : null;

      const userRating = query.userId
        ? store.ratings?.find((r) => r.userId === query.userId)?.rating || null
        : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        overallRating: avgRating,
        userRating,
        totalRatings: store.ratings?.length || 0,
      };
    });
  }

  async findStoreByOwner(ownerId: number) {
    const store = await this.storeRepo.findOne({
      where: { ownerId },
      relations: ['ratings', 'ratings.user'],
    });
    if (!store) throw new NotFoundException('Store not found for this owner');

    const avgRating =
      store.ratings?.length > 0
        ? parseFloat(
            (store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length).toFixed(2),
          )
        : null;

    const ratingUsers = store.ratings.map((r) => ({
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      rating: r.rating,
      ratedAt: r.updatedAt,
    }));

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      averageRating: avgRating,
      totalRatings: store.ratings.length,
      ratingUsers,
    };
  }
}
