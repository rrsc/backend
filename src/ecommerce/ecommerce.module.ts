import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsController } from './controllers/products.controller';
import { SalesController } from './controllers/sales.controller';
import { CustomersController } from './controllers/customers.controller';
import { BooksController } from './controllers/books.controller';
import { MoviesController } from './controllers/movies.controller';
import { VinylsController } from './controllers/vinyls.controller';
import { CompactDiscsController } from './controllers/compact-discs.controller';
import { FrontendProductsController } from './controllers/frontend-products.controller'; // Nuevo
import { ProductsService } from './services/products.service';
import { SalesService } from './services/sales.service';
import { CustomersService } from './services/customers.service';
import { BooksService } from './services/books.service';
import { MoviesService } from './services/movies.service';
import { VinylsService } from './services/vinyls.service';
import { CompactDiscsService } from './services/compact-discs.service';
import { ShoppingCartService } from './services/shopping-cart.service'; // Nuevo
import { ProjectionsService } from './services/projections.service';
import { Product } from './entities/product.entity';
import { ProductType } from './entities/product-type.entity';
import { Book } from './entities/book.entity';
import { Movie } from './entities/movie.entity';
import { Vinyl } from './entities/vinyl.entity';
import { CompactDisc } from './entities/compact-disc.entity';
import { Customer } from './entities/customer.entity';
import { Sale } from './entities/sale.entity';
import { SaleItem } from './entities/sale-item.entity';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { ShoppingCart } from './entities/shopping-cart.entity'; // Nuevos
import { Author } from './entities/author.entity'; // Nuevo
import { Actor } from './entities/actor.entity'; // Nuevo
import { MusicAlbum } from './entities/music-album.entity'; // Nuevos
import { CartItem } from './entities/cart-item.entity';
import { MusicCover } from './entities/music-cover.entity';
import { ShoppingCartController } from './controllers/shopping-cart.controller';
import { BookCover } from './entities/book-cover.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductType,
      Book,
      BookCover,
      Movie,
      Vinyl,
      CompactDisc,
      Customer,
      Sale,
      SaleItem,
      InventoryMovement,
      ShoppingCart, // Nuevo
      CartItem, // Nuevo
      Author, // Nuevo
      Actor, // Nuevo
      MusicAlbum, // Nuevo
      MusicCover, // Nuevo
    ]),
  ],
  controllers: [
    ProductsController,
    SalesController,
    CustomersController,
    BooksController,
    MoviesController,
    VinylsController,
    CompactDiscsController,
    FrontendProductsController, // Nuevo
    ShoppingCartController, // Nuevo
  ],
  providers: [
    ProductsService,
    SalesService,
    CustomersService,
    BooksService,
    MoviesService,
    VinylsService,
    CompactDiscsService,
    ShoppingCartService, // Nuevo
    ProjectionsService,
  ],
  exports: [
    ProductsService,
    SalesService,
    CustomersService,
    BooksService,
    MoviesService,
    VinylsService,
    CompactDiscsService,
    ShoppingCartService, // Nuevo
    ProjectionsService,
  ],
})
export class EcommerceModule {}
