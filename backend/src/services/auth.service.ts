import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { redisClient } from '../config/redis.config';

const prisma = new PrismaClient();

interface RegisterInput {
  email: string;
  username: string;
  password: string;
  role?: 'USER' | 'ADMIN';
}

interface LoginInput {
  email: string;
  password: string;
}

class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private readonly SALT_ROUNDS = 10;

  async register(input: RegisterInput) {
    const { email, username, password } = input;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        role: input.role || 'USER',
      },
    });

    // Generate token
    const token = this.generateToken(user.id);

    // Store session in Redis
    await this.storeSession(user.id, token);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      token,
    };
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('Password Salah');
    }

    // Generate token
    const token = this.generateToken(user.id);

    // Store session in Redis
    await this.storeSession(user.id, token);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
      token,
    };
  }

  async logout(userId: number) {
    // Remove session from Redis
    await redisClient.del(`session:${userId}`);
  }

  private generateToken(userId: number): string {
    return jwt.sign({ userId }, this.JWT_SECRET, { expiresIn: '24h' });
  }

  private async storeSession(userId: number, token: string) {
    await redisClient.set(`session:${userId}`, token, {
      EX: 24 * 60 * 60, // 24 hours in seconds
    });
  }

  async validateToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as { userId: number };
      const storedToken = await redisClient.get(`session:${decoded.userId}`);

      if (!storedToken || storedToken !== token) {
        throw new Error('Invalid session');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}

export const authService = new AuthService();
