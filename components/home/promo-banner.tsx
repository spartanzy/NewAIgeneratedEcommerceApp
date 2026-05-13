"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PromoBanner() {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Large Banner */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative group overflow-hidden rounded-3xl bg-gradient-to-br from-primary/90 to-primary min-h-[400px] lg:row-span-2"
          >
            <div className="absolute inset-0 z-0">
              <Image
                src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80"
                alt="MacBook Pro"
                fill
                className="object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="relative z-10 p-8 lg:p-12 h-full flex flex-col justify-end">
              <span className="text-primary-foreground/80 font-medium mb-2">
                Limited Time Offer
              </span>
              <h3 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-4 text-balance">
                MacBook Pro M3
              </h3>
              <p className="text-primary-foreground/80 mb-6 max-w-md text-pretty">
                Experience unprecedented power and efficiency. Save up to $200 on select models.
              </p>
              <Link href="/products/2">
                <Button
                  variant="secondary"
                  size="lg"
                  className="gap-2 group/btn w-fit"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Small Banners */}
          <div className="grid gap-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative group overflow-hidden rounded-3xl bg-gradient-to-r from-accent/90 to-accent min-h-[190px]"
            >
              <div className="absolute right-0 top-0 bottom-0 w-1/2 z-0">
                <Image
                  src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&q=80"
                  alt="AirPods Pro"
                  fill
                  className="object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="relative z-10 p-6 lg:p-8">
                <span className="text-accent-foreground/80 text-sm font-medium">
                  Bestseller
                </span>
                <h3 className="text-xl lg:text-2xl font-bold text-accent-foreground mt-1 mb-2">
                  AirPods Pro 2
                </h3>
                <p className="text-accent-foreground/80 text-sm mb-4">
                  Active Noise Cancellation
                </p>
                <Link href="/products/3">
                  <Button variant="secondary" size="sm" className="gap-1">
                    Explore
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative group overflow-hidden rounded-3xl bg-gradient-to-r from-secondary to-secondary/80 border border-border min-h-[190px]"
            >
              <div className="absolute right-0 top-0 bottom-0 w-1/2 z-0">
                <Image
                  src="https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&q=80"
                  alt="PlayStation 5"
                  fill
                  className="object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="relative z-10 p-6 lg:p-8">
                <span className="text-secondary-foreground/80 text-sm font-medium">
                  Gaming
                </span>
                <h3 className="text-xl lg:text-2xl font-bold text-secondary-foreground mt-1 mb-2">
                  PlayStation 5
                </h3>
                <p className="text-secondary-foreground/70 text-sm mb-4">
                  Next-gen gaming experience
                </p>
                <Link href="/products/9">
                  <Button variant="outline" size="sm" className="gap-1">
                    Explore
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
