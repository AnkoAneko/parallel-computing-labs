import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { UserClient } from './user.client';
import { CatalogClient } from './catalog.client';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 3,
    }),
  ],
  providers: [UserClient, CatalogClient],
  exports: [UserClient, CatalogClient],
})
export class ClientsModule {}
