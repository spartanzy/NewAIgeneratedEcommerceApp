"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();

  const inWishlist = isInWishlist(product.id);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/products/${product.id}`}>
        <div className="group relative bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl">
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-muted">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {discount > 0 && (
                <span className="px-2 py-1 bg-accent text-accent-foreground text-xs font-medium rounded-full">
                  -{discount}%
                </span>
              )}
              {!product.inStock && (
                <span className="px-2 py-1 bg-muted-foreground text-background text-xs font-medium rounded-full">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Quick Actions — visible on small screens; hover reveal on md+ */}
            <div
              className={cn(
                "absolute top-3 right-3 flex flex-col gap-2 transition-all duration-300",
                "opacity-100 translate-y-0",
                "md:opacity-0 md:translate-y-2 md:pointer-events-none",
                "md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto"
              )}
            >
              <Button
                size="icon"
                variant="secondary"
                className={cn(
                  "w-9 h-9 rounded-full shadow-lg",
                  inWishlist && "bg-accent text-accent-foreground"
                )}
                onClick={handleToggleWishlist}
              >
                <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
              </Button>
              <Link href={`/products/${product.id}`}>
                <Button
                  size="icon"
                  variant="secondary"
                  className="w-9 h-9 rounded-full shadow-lg"
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Add to Cart — visible on small screens; hover reveal on md+ */}
            <div
              className={cn(
                "absolute bottom-3 left-3 right-3 transition-all duration-300",
                "opacity-100 translate-y-0",
                "md:opacity-0 md:translate-y-2 md:pointer-events-none",
                "md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto"
              )}
            >
              <Button
                className="w-full gap-2 shadow-lg"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{product.brand}</p>
            <h3 className="font-medium text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {product.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{product.rating}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.reviews.toLocaleString()} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                ${product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ${product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
