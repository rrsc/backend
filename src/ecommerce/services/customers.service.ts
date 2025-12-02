import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.customerRepository.createQueryBuilder('customer');

    if (search) {
      query.where(
        '(customer.firstName ILIKE :search OR customer.lastName ILIKE :search OR customer.email ILIKE :search OR customer.identification ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [customers, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('customer.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: customers,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ['sales', 'sales.items'],
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async create(createCustomerDto: CreateCustomerDto) {
    // Verificar si ya existe un cliente con la misma identificación o email
    const existingCustomer = await this.customerRepository.findOne({
      where: [
        { identification: createCustomerDto.identification },
        { email: createCustomerDto.email },
      ],
    });

    if (existingCustomer) {
      throw new ConflictException('A customer with this identification or email already exists');
    }

    const customer = this.customerRepository.create(createCustomerDto);
    return this.customerRepository.save(customer);
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto) {
    const customer = await this.findOne(id);

    // Verificar duplicados (excluyendo el actual)
    if (updateCustomerDto.identification || updateCustomerDto.email) {
      const existingCustomer = await this.customerRepository.findOne({
        where: [
          { identification: updateCustomerDto.identification, id: Not(id) },
          { email: updateCustomerDto.email, id: Not(id) },
        ],
      });

      if (existingCustomer) {
        throw new ConflictException('A customer with this identification or email already exists');
      }
    }

    await this.customerRepository.update(id, updateCustomerDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const customer = await this.findOne(id);
    
    // Verificar si tiene ventas asociadas
    if (customer.sales && customer.sales.length > 0) {
      throw new BadRequestException('Cannot delete customer with associated sales');
    }

    await this.customerRepository.delete(id);
    return { message: 'Customer deleted successfully' };
  }
}
