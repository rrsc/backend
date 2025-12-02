import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Person } from '../entities/person.entity';
import { CreatePersonDto } from '../dto/create-person.dto';
import { UpdatePersonDto } from '../dto/update-person.dto';

@Injectable()
export class PersonsService {
  constructor(
    @InjectRepository(Person)
    private personRepository: Repository<Person>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.personRepository.createQueryBuilder('person');

    if (search) {
      query.where(
        '(person.identification ILIKE :search OR person.firstName ILIKE :search OR person.lastName ILIKE :search OR person.email ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [persons, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('person.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: persons,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const person = await this.personRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!person) {
      throw new NotFoundException('Person not found');
    }

    return person;
  }

  async create(createPersonDto: CreatePersonDto) {
    // Verificar si ya existe una persona con la misma identificación o email
    const existingPerson = await this.personRepository.findOne({
      where: [
        { identification: createPersonDto.identification },
        { email: createPersonDto.email },
      ],
    });

    if (existingPerson) {
      throw new ConflictException('A person with this identification or email already exists');
    }

    const person = this.personRepository.create(createPersonDto);
    return this.personRepository.save(person);
  }

  async update(id: string, updatePersonDto: UpdatePersonDto) {
    const person = await this.findOne(id);

    // Verificar duplicados (excluyendo el actual)
    if (updatePersonDto.identification || updatePersonDto.email) {
      const existingPerson = await this.personRepository.findOne({
        where: [
          { identification: updatePersonDto.identification, id: Not(id) },
          { email: updatePersonDto.email, id: Not(id) },
        ],
      });

      if (existingPerson) {
        throw new ConflictException('A person with this identification or email already exists');
      }
    }

    await this.personRepository.update(id, updatePersonDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const person = await this.findOne(id);
    
    // Verificar si tiene usuario asociado
    if (person.user) {
      throw new ConflictException('Cannot delete person with associated user');
    }

    await this.personRepository.delete(id);
    return { message: 'Person deleted successfully' };
  }

  async searchPersons(search: string, limit: number = 10) {
    const persons = await this.personRepository
      .createQueryBuilder('person')
      .where(
        '(person.identification ILIKE :search OR person.firstName ILIKE :search OR person.lastName ILIKE :search OR person.email ILIKE :search)',
        { search: `%${search}%` }
      )
      .leftJoinAndSelect('person.user', 'user')
      .take(limit)
      .getMany();

    return persons;
  }
}
