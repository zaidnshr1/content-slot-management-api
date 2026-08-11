import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../database/supabase.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async create(userId: string, createClientDto: CreateClientDto) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .insert({
        user_id: userId,
        company_name: createClientDto.companyName,
        contact_person: createClientDto.contactPerson,
        email: createClientDto.email,
        phone: createClientDto.phone,
      })
      .select('*')
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findAll(userId: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async findOne(userId: string, id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    if (!data) {
      throw new NotFoundException('Data klien tidak ditemukan');
    }

    return data;
  }

  async update(userId: string, id: string, updateClientDto: UpdateClientDto) {
    await this.findOne(userId, id);

    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .update({
        company_name: updateClientDto.companyName,
        contact_person: updateClientDto.contactPerson,
        email: updateClientDto.email,
        phone: updateClientDto.phone,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return data;
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    const { error } = await this.supabaseService
      .getClient()
      .from('clients')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return { message: 'Data klien berhasil dihapus' };
  }
}
