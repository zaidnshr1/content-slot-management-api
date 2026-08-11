import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('Autentikasi')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Melakukan proses masuk pengguna dan menerbitkan token akses JWT' })
  @ApiResponse({ status: 200, description: 'Proses masuk berhasil, token akses diterbitkan' })
  @ApiResponse({ status: 401, description: 'Kredensial yang diberikan tidak sesuai' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
