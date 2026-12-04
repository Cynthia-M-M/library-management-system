import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateGenreDto {
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name cannot be empty' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Slug must be a string' })
  @IsNotEmpty({ message: 'Slug cannot be empty' })
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must consist of lowercase letters, numbers, and hyphens',
  })
  slug?: string;
}
