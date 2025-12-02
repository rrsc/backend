import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Promotion, VolumeDiscountTier } from '../entities/promotion.entity';
import { ShoppingCart } from '../entities/shopping-cart.entity';

interface AppliedPromotionDetail {
  promotion: {
    id: string;
    name: string;
    type: string;
  };
  promotionId: string;
  promotionName: string;
  promotionType: string;
  discountAmount: number;
  freeProducts: any[];
  appliedTier: VolumeDiscountTier | null;
}

@Injectable()
export class PromotionService {
  private readonly logger = new Logger(PromotionService.name);

  constructor(
    @InjectRepository(Promotion)
    private promotionRepository: Repository<Promotion>,
  ) { }

  async getApplicablePromotions(cart: ShoppingCart): Promise<Promotion[]> {
    const activePromotions = await this.promotionRepository.find({
      where: {
        isActive: true,
        startDate: LessThanOrEqual(new Date()),
        endDate: MoreThanOrEqual(new Date()),
      },
      relations: ['applicableProducts', 'freeProducts'],
    });

    const applicablePromotions = activePromotions.filter(promotion => {
      return this.isPromotionApplicable(promotion, cart);
    });

    return applicablePromotions;
  }

  private isPromotionApplicable(promotion: Promotion, cart: ShoppingCart): boolean {
    if (!promotion.isActive) return false;
    if (promotion.usageLimit > 0 && promotion.usedCount >= promotion.usageLimit) return false;
    if (promotion.startDate > new Date() || promotion.endDate < new Date()) return false;

    switch (promotion.type) {
      case 'BUY_X_GET_Y':
        return this.checkBuyXGetYPromotion(promotion, cart);
      case 'BUNDLE':
        return this.checkBundlePromotion(promotion, cart);
      case 'VOLUME_DISCOUNT':
        return this.checkVolumeDiscountPromotion(promotion, cart);
      case 'PERCENTAGE':
      case 'FIXED_AMOUNT':
        return this.checkStandardPromotion(promotion, cart);
      default:
        return false;
    }
  }

  private checkVolumeDiscountPromotion(promotion: Promotion, cart: ShoppingCart): boolean {
    if (!promotion.volumeDiscountTiers || promotion.volumeDiscountTiers.length === 0) {
      return false;
    }

    const applicableItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const totalQuantity = applicableItems.reduce((sum, item) => sum + item.quantity, 0);

    // Verificar si la cantidad total alcanza algún tier
    return promotion.volumeDiscountTiers.some(tier => totalQuantity >= tier.minQuantity);
  }

  private checkBuyXGetYPromotion(promotion: Promotion, cart: ShoppingCart): boolean {
    const applicableItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const totalQuantity = applicableItems.reduce((sum, item) => sum + item.quantity, 0);
    return totalQuantity >= promotion.buyQuantity;
  }

  private checkBundlePromotion(promotion: Promotion, cart: ShoppingCart): boolean {
    const requiredProducts = promotion.applicableProducts;
    const cartProductIds = cart.items.map(item => item.productId);

    return requiredProducts.every(product =>
      cartProductIds.includes(product.id)
    );
  }

  private checkStandardPromotion(promotion: Promotion, cart: ShoppingCart): boolean {
    const hasApplicableProducts = cart.items.some(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );
    return hasApplicableProducts;
  }

  async applyPromotionToCart(cart: ShoppingCart, promotion: Promotion): Promise<any> {
    const discountDetails = {
      promotionId: promotion.id,
      promotionName: promotion.name,
      promotionType: promotion.type,
      discountAmount: 0,
      freeProducts: [] as any[],
      appliedTier: null as VolumeDiscountTier | null,
    };

    switch (promotion.type) {
      case 'BUY_X_GET_Y':
        discountDetails.freeProducts = await this.applyBuyXGetYPromotion(cart, promotion);
        break;
      case 'BUNDLE':
        discountDetails.discountAmount = await this.applyBundlePromotion(cart, promotion);
        break;
      case 'VOLUME_DISCOUNT':
        const volumeResult = await this.applyVolumeDiscountPromotion(cart, promotion);
        discountDetails.discountAmount = volumeResult.discountAmount;
        discountDetails.appliedTier = volumeResult.appliedTier;
        break;
      case 'PERCENTAGE':
        discountDetails.discountAmount = await this.applyPercentagePromotion(cart, promotion);
        break;
      case 'FIXED_AMOUNT':
        discountDetails.discountAmount = await this.applyFixedAmountPromotion(cart, promotion);
        break;
    }

    return discountDetails;
  }

  private async applyVolumeDiscountPromotion(cart: ShoppingCart, promotion: Promotion): Promise<{ discountAmount: number; appliedTier: VolumeDiscountTier | null }> {
    const applicableItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const totalQuantity = applicableItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = applicableItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    // Encontrar el tier aplicable más alto
    const applicableTiers = promotion.volumeDiscountTiers
      .filter(tier => totalQuantity >= tier.minQuantity)
      .sort((a, b) => b.minQuantity - a.minQuantity); // Ordenar de mayor a menor

    if (applicableTiers.length === 0) {
      return { discountAmount: 0, appliedTier: null };
    }

    const bestTier = applicableTiers[0];
    let discountAmount = 0;

    if (bestTier.discountPercentage) {
      discountAmount = subtotal * (bestTier.discountPercentage / 100);
    } else if (bestTier.discountAmount) {
      discountAmount = bestTier.discountAmount;
    }

    this.logger.log(`Applied volume discount: ${bestTier.discountPercentage || bestTier.discountAmount}% for ${totalQuantity} items`);

    return {
      discountAmount: Math.round(discountAmount * 100) / 100,
      appliedTier: bestTier,
    };
  }

  private async applyBuyXGetYPromotion(cart: ShoppingCart, promotion: Promotion): Promise<any[]> {
    const applicableItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const totalQuantity = applicableItems.reduce((sum, item) => sum + item.quantity, 0);
    const freeQuantity = Math.floor(totalQuantity / promotion.buyQuantity) * promotion.getQuantity;

    return promotion.freeProducts.map(product => ({
      productId: product.id,
      productName: product.name,
      quantity: freeQuantity,
      unitPrice: 0,
    }));
  }

  private async applyBundlePromotion(cart: ShoppingCart, promotion: Promotion): Promise<number> {
    const bundleItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const bundleSubtotal = bundleItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    if (promotion.discountPercentage) {
      return bundleSubtotal * (promotion.discountPercentage / 100);
    } else if (promotion.discountAmount) {
      return promotion.discountAmount;
    }

    return 0;
  }

  private async applyPercentagePromotion(cart: ShoppingCart, promotion: Promotion): Promise<number> {
    const applicableItems = cart.items.filter(item =>
      promotion.applicableProducts.some(product => product.id === item.productId)
    );

    const applicableSubtotal = applicableItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    return applicableSubtotal * (promotion.discountPercentage / 100);
  }

  private async applyFixedAmountPromotion(cart: ShoppingCart, promotion: Promotion): Promise<number> {
    return promotion.discountAmount || 0;
  }

  // NUEVO: Método para calcular todos los descuentos aplicables
  async calculateAllDiscounts(cart: ShoppingCart): Promise<{
    totalDiscount: number;
    appliedPromotions: AppliedPromotionDetail[];
    finalAmount: number;
  }> {
    const promotions = await this.getApplicablePromotions(cart);
    const cartSubtotal = cart.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    let totalDiscount = 0;
    const appliedPromotions: AppliedPromotionDetail[] = []; // ← Especifica el tipo

    for (const promotion of promotions) {
      const discountDetails = await this.applyPromotionToCart(cart, promotion);

      if (discountDetails.discountAmount > 0 || discountDetails.freeProducts.length > 0) {
        totalDiscount += discountDetails.discountAmount;

        // Crea el objeto explícitamente en lugar de usar spread
        appliedPromotions.push({
          promotion: {
            id: promotion.id,
            name: promotion.name,
            type: promotion.type,
          },
          promotionId: discountDetails.promotionId,
          promotionName: discountDetails.promotionName,
          promotionType: discountDetails.promotionType,
          discountAmount: discountDetails.discountAmount,
          freeProducts: discountDetails.freeProducts,
          appliedTier: discountDetails.appliedTier,
        });
      }
    }

    return {
      totalDiscount: Math.round(totalDiscount * 100) / 100,
      appliedPromotions,
      finalAmount: cartSubtotal - totalDiscount,
    };
  }
}
