// auth/auth.service.ts
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}


//login to create user
  async register(name: string, email: string, password: string) {
    const existingUser = await this.usersService.findByEmail(email);


// check if user alredy exists 
    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // conts to create user
    const user = await this.usersService.create({
      name,
      email,
      password: hashedPassword,
    });

    return { user };
  }


  async login(email: string, password: string) {

    // find user by email
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // compare email with password
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // generate token
    const token = this.jwtService.sign({ sub: user.id, email: user.email });

    return { token };
  }
}