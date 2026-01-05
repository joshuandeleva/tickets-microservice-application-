import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateEventDto {
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  @MaxLength(255)
  title: string;

  @IsString({ message: 'Description must be a string' })
  @IsOptional()
  description?: string;

  @IsString({ message: 'Location must be a string' })
  @IsNotEmpty({ message: 'Location is required' })
  @MaxLength(255)
  location: string;

  @IsDateString({}, { message: 'Date must be a valid date string' })
  @IsNotEmpty({ message: 'Event date  is required' })
  date: string;

  @IsInt({ message: 'Capacity must be a integer' })
  @Min(1, { message: 'Capacity must be at least 1' })
  @IsNotEmpty({ message: 'Capacity is required' })
  capacity: number;

  @IsInt({ message: 'Price must be a integer' })
  @Min(0, { message: 'Price must be at least 0' })
  @IsNotEmpty({ message: 'Price is required' })
  @IsOptional()
  price?: number;
}
