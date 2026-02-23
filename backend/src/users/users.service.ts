import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../entities/user.entity';
import { Store } from '../entities/store.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Store)
    private storeRepo: Repository<Store>,
  ) {}

  async create(data: {
    name: string;
    email: string;
    password: string;
    address: string;
    role: UserRole;
  }) {
    const existing = await this.userRepo.findOne({ where: { email: data.email } });
    if (existing) throw new ConflictException('Email already exists');

    const hashed = await bcrypt.hash(data.password, 10);
    const user = this.userRepo.create({ ...data, password: hashed });
    const saved = await this.userRepo.save(user);
    const { password, ...result } = saved;
    return result;
  }

  async findAll(query: {
    name?: string;
    email?: string;
    address?: string;
    role?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const where: any = {};
    if (query.name) where.name = ILike(`%${query.name}%`);
    if (query.email) where.email = ILike(`%${query.email}%`);
    if (query.address) where.address = ILike(`%${query.address}%`);
    if (query.role) where.role = query.role;

    const order: any = {};
    if (query.sortBy) {
      order[query.sortBy] = query.sortOrder || 'ASC';
    } else {
      order.createdAt = 'DESC';
    }

    return this.userRepo.find({ where, order });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    // If store owner, fetch their store's rating
    if (user.role === UserRole.STORE_OWNER) {
      const store = await this.storeRepo.findOne({
        where: { ownerId: user.id },
        relations: ['ratings'],
      });
      if (store && store.ratings?.length > 0) {
        const avg = store.ratings.reduce((sum, r) => sum + r.rating, 0) / store.ratings.length;
        return { ...user, storeRating: parseFloat(avg.toFixed(2)), storeName: store.name };
      }
      return { ...user, storeRating: null, storeName: store?.name || null };
    }
    return user;
  }
}
