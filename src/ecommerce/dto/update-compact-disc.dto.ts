import { PartialType } from '@nestjs/swagger';
import { CreateCompactDiscDto } from './create-compact-disc.dto';

export class UpdateCompactDiscDto extends PartialType(CreateCompactDiscDto) {}
