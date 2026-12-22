import {
  Controller,
  UseGuards,
  Post,
  Get,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpException,
  UseInterceptors,
  UploadedFile,
  Header,
  StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiBody,
  ApiConsumes,
  ApiParam,
  ApiResponse,
  ApiProduces,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { EvidenceUseCases } from '../../application/use-cases/evidence.use-cases.js';
import { EvidenceError } from '../../application/errors/evidence.errors.js';
import {
  EVIDENCE_TYPES,
  type Evidence,
} from '../../domain/models/evidence.model.js';
import { UploadEvidenceDto, EvidenceResponseDto } from '../dto/evidence.dto.js';
import { EvidenceLinks } from '../evidence-links.js';

@ApiTags('Evidence')
@ApiBearerAuth()
@ApiParam({
  name: 'id',
  type: String,
  format: 'uuid',
  description: 'Report ID',
})
@ApiBadRequestResponse({ description: 'Invalid UUID or input' })
@ApiUnauthorizedResponse({ description: 'Authentication required' })
@ApiForbiddenResponse({ description: 'Access denied or expired link' })
@ApiNotFoundResponse({ description: 'Report or evidence not found' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('citizen', 'operator', 'admin')
@Controller('reports/:id/evidence')
export class EvidenceController {
  constructor(
    private readonly cases: EvidenceUseCases,
    private readonly links: EvidenceLinks,
  ) {}
  private response(
    row: Evidence,
    user: AuthenticatedUser,
  ): EvidenceResponseDto {
    const { id, reportId, type, mimeType, fileSizeBytes, createdAt } = row;
    return {
      id,
      reportId,
      type,
      mimeType,
      fileSizeBytes,
      createdAt,
      fileUrl: this.links.generateAccessUrl(row, user.id),
    };
  }
  private async run<T>(operation: Promise<T>) {
    try {
      return await operation;
    } catch (error) {
      if (error instanceof EvidenceError)
        throw new HttpException(error.message, error.status);
      throw error;
    }
  }
  @Post()
  @ApiOperation({
    summary: 'Upload one JPEG, PNG or WebP (up to 5 MiB)',
    description:
      'Owner on pending reports (initial). Assigned operator or administrator on in_progress reports (resolution). Avoid faces and private information.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'type'],
      properties: {
        file: { type: 'string', format: 'binary' },
        type: { type: 'string', enum: [...EVIDENCE_TYPES] },
      },
    },
  })
  @ApiCreatedResponse({ type: EvidenceResponseDto })
  @ApiConflictResponse({
    description: 'Invalid report status or photo limit reached',
  })
  @ApiResponse({ status: 413, description: 'File too large' })
  @ApiResponse({ status: 502, description: 'Storage unavailable' })
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: UploadEvidenceDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.response(
      await this.run(this.cases.upload(id, user, body.type, file)),
      user,
    );
  }
  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({
    summary: 'List photos for the owner, assigned operator or administrator',
  })
  @ApiOkResponse({ type: [EvidenceResponseDto] })
  async list(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return (await this.run(this.cases.list(id, user))).map((row) =>
      this.response(row, user),
    );
  }
  @Get(':imageId/file')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  @ApiOperation({
    summary: 'Download using the signed fileUrl and the same user account',
  })
  @ApiParam({ name: 'imageId', type: String, format: 'uuid' })
  @ApiProduces('image/jpeg', 'image/png', 'image/webp')
  @ApiOkResponse({ schema: { type: 'string', format: 'binary' } })
  @ApiResponse({ status: 502, description: 'Storage unavailable' })
  async download(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('expires') expires: string,
    @Query('signature') signature: string,
  ) {
    this.links.verify(id, imageId, user.id, expires, signature);
    const image = await this.run(this.cases.download(id, user, imageId));
    return new StreamableFile(image.buffer, { type: image.mime });
  }
}
