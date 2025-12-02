import { PartialType } from '@nestjs/swagger';
import { CreatePromotionDto } from 'src/ecommerce/dto/create-promotion.dto';

export class UpdatePromotionDto extends PartialType(CreatePromotionDto) {}
