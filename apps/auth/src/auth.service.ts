import { DatabaseService, users, OutboxService } from '@app/database';
import { KAFKA_TOPICS } from '@app/kafka';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

@Injectable()
export class AuthService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly outboxService: OutboxService,
  ) {}

  async register(email: string, password: string, name: string) {
    const isUserExists = await this.dbService.db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (isUserExists.length > 0) {
      throw new ConflictException('User already exists');
    }
    // hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create the user

    const [user] = await this.dbService.db
      .insert(users)
      .values({
        email,
        name,
        password: hashedPassword,
      })
      .returning();

    // Add event to outbox for reliable delivery
    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.USER_REGISTERED,
      key: user.id,
      payload: {
        userId: user.id,
        email: user.email,
        name: user.name,
        timestamp: new Date().toISOString(),
      },
    });

    return { message: 'User registered successfully', userId: user.id };
  }

  async login(email: string, password: string) {
    const [user] = await this.dbService.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // generate jwt
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    // Add event to outbox for reliable delivery
    await this.outboxService.addEvent({
      topic: KAFKA_TOPICS.USER_LOGIN,
      key: user.id,
      payload: {
        userId: user.id,
        email: user.email,
        timestamp: new Date().toISOString(),
      },
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async getProfile(userId: string) {
    const [user] = await this.dbService.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!user) {
      throw new UnauthorizedException('User Not Found');
    }
    return user;
  }
}
