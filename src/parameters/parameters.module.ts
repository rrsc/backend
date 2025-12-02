import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParameterGroup } from './entities/parameter-group.entity';
import { Parameter } from './entities/parameter.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ParameterGroup,
      Parameter,
    ]),
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class ParametersModule {}
