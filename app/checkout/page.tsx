"use client";

import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Lock,
  CreditCard,
  Check,
  Truck,
  Package,
} from "lucide-react";
import { CheckoutEmailVerification } from "@/components/checkout/checkout-email-verification";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Step = "shipping" | "payment" | "review";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, getCartTotal, clearCart, isAuthenticated } = useStore();

  const [emailVerified, setEmailVerified] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>("shipping");
  const [isProcessing, setIsProcessing] = useState(false);

  const [shippingInfo, setShippingInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
  });

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "",
    cardName: "",
    expiry: "",
    cvv: "",
  });

  const onEmailVerified = useCallback((verifiedEmail: string) => {
    setEmailVerified(true);
    setShippingInfo((prev) => ({ ...prev, email: verifiedEmail }));
  }, []);

  const subtotal = useMemo(() => getCartTotal(), [cart, getCartTotal]);
  const shipping = subtotal > 99 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const steps: { id: Step; label: string; icon: React.ElementType }[] = [
    { id: "shipping", label: "Shipping", icon: Truck },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "review", label: "Review", icon: Package },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!emailVerified) {
      return;
    }

    if (currentStep === "shipping") {
      setCurrentStep("payment");
    } else if (currentStep === "payment") {
      setCurrentStep("review");
    } else {
      setIsProcessing(true);
      // Simulate order processing
      await new Promise((resolve) => setTimeout(resolve, 2000));
      clearCart();
      router.push("/checkout/success");
    }
  };

  if (cart.length === 0) {
    return (
      <>
        <Header />
        <main className="min-h-screen flex items-center justify-center py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md mx-auto px-4"
          >
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Add some items to your cart to checkout.
            </p>
            <Link href="/products">
              <Button size="lg">Start Shopping</Button>
            </Link>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen py-8">
        <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
          {/* Back Link */}
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Cart
          </Link>

          {/* Step Indicator */}
          {emailVerified && (
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                        index <= currentStepIndex
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      {index < currentStepIndex ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <step.icon className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={cn(
                        "ml-2 text-sm font-medium hidden sm:block",
                        index <= currentStepIndex
                          ? "text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        "w-12 sm:w-24 h-0.5 mx-2 sm:mx-4",
                        index < currentStepIndex ? "bg-primary" : "bg-border"
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-2">
              {!emailVerified ? (
                <CheckoutEmailVerification onVerified={onEmailVerified} />
              ) : (
              <motion.form
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleSubmit}
                className="bg-card border border-border rounded-xl p-6"
              >
                {/* Shipping Step */}
                {currentStep === "shipping" && (
                  <>
                    <h2 className="text-xl font-semibold mb-6">
                      Shipping Information
                    </h2>

                    {!isAuthenticated && (
                      <div className="mb-6 p-4 bg-muted rounded-lg">
                        <p className="text-sm">
                          Already have an account?{" "}
                          <Link
                            href="/login?redirect=/checkout"
                            className="text-primary font-medium hover:underline"
                          >
                            Sign in
                          </Link>{" "}
                          for a faster checkout.
                        </p>
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          First Name
                        </label>
                        <Input
                          required
                          value={shippingInfo.firstName}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              firstName: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Last Name
                        </label>
                        <Input
                          required
                          value={shippingInfo.lastName}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              lastName: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Email
                        </label>
                        <Input
                          type="email"
                          required
                          readOnly
                          title="Verified at checkout — use Change email in verification to update"
                          value={shippingInfo.email}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              email: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Phone
                        </label>
                        <Input
                          type="tel"
                          value={shippingInfo.phone}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              phone: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium mb-2">
                          Address
                        </label>
                        <Input
                          required
                          value={shippingInfo.address}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              address: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          City
                        </label>
                        <Input
                          required
                          value={shippingInfo.city}
                          onChange={(e) =>
                            setShippingInfo({
                              ...shippingInfo,
                              city: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            State
                          </label>
                          <Input
                            required
                            value={shippingInfo.state}
                            onChange={(e) =>
                              setShippingInfo({
                                ...shippingInfo,
                                state: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            ZIP Code
                          </label>
                          <Input
                            required
                            value={shippingInfo.zip}
                            onChange={(e) =>
                              setShippingInfo({
                                ...shippingInfo,
                                zip: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Payment Step */}
                {currentStep === "payment" && (
                  <>
                    <h2 className="text-xl font-semibold mb-6">
                      Payment Information
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Card Number
                        </label>
                        <div className="relative">
                          <Input
                            required
                            placeholder="1234 5678 9012 3456"
                            value={paymentInfo.cardNumber}
                            onChange={(e) =>
                              setPaymentInfo({
                                ...paymentInfo,
                                cardNumber: e.target.value,
                              })
                            }
                            className="pl-10"
                          />
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Name on Card
                        </label>
                        <Input
                          required
                          value={paymentInfo.cardName}
                          onChange={(e) =>
                            setPaymentInfo({
                              ...paymentInfo,
                              cardName: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Expiry Date
                          </label>
                          <Input
                            required
                            placeholder="MM/YY"
                            value={paymentInfo.expiry}
                            onChange={(e) =>
                              setPaymentInfo({
                                ...paymentInfo,
                                expiry: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            CVV
                          </label>
                          <Input
                            required
                            type="password"
                            maxLength={4}
                            placeholder="123"
                            value={paymentInfo.cvv}
                            onChange={(e) =>
                              setPaymentInfo({
                                ...paymentInfo,
                                cvv: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-muted rounded-lg flex items-center gap-3">
                      <Lock className="w-5 h-5 text-primary" />
                      <p className="text-sm text-muted-foreground">
                        Your payment information is encrypted and secure.
                      </p>
                    </div>
                  </>
                )}

                {/* Review Step */}
                {currentStep === "review" && (
                  <>
                    <h2 className="text-xl font-semibold mb-6">Review Order</h2>

                    <div className="space-y-6">
                      {/* Shipping Address */}
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">Shipping Address</h3>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setCurrentStep("shipping")}
                          >
                            Edit
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {shippingInfo.firstName} {shippingInfo.lastName}
                          <br />
                          {shippingInfo.address}
                          <br />
                          {shippingInfo.city}, {shippingInfo.state}{" "}
                          {shippingInfo.zip}
                          <br />
                          {shippingInfo.email}
                        </p>
                      </div>

                      {/* Payment Method */}
                      <div className="p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">Payment Method</h3>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setCurrentStep("payment")}
                          >
                            Edit
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Card ending in ****
                          {paymentInfo.cardNumber.slice(-4) || "****"}
                        </p>
                      </div>

                      {/* Order Items */}
                      <div>
                        <h3 className="font-medium mb-4">Order Items</h3>
                        <div className="space-y-3">
                          {cart.map((item) => (
                            <div
                              key={`${item.product.id}-${item.selectedColor ?? ""}-${item.selectedStorage ?? ""}`}
                              className="flex items-center gap-4"
                            >
                              <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                                <Image
                                  src={item.product.image}
                                  alt={item.product.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">
                                  {item.product.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Qty: {item.quantity}
                                </p>
                              </div>
                              <p className="font-medium">
                                $
                                {(
                                  item.product.price * item.quantity
                                ).toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
                  {currentStepIndex > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCurrentStep(steps[currentStepIndex - 1].id)}
                    >
                      Back
                    </Button>
                  ) : (
                    <div />
                  )}
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isProcessing}
                    className="min-w-[150px]"
                  >
                    {isProcessing ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        Processing...
                      </span>
                    ) : currentStep === "review" ? (
                      `Pay $${total.toFixed(2)}`
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </motion.form>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-xl p-6 sticky top-32">
                <h2 className="text-lg font-semibold mb-6">Order Summary</h2>

                {/* Items */}
                <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedColor ?? ""}-${item.selectedStorage ?? ""}`}
                      className="flex items-center gap-3"
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {item.product.name}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        ${(item.product.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-3 text-sm border-t border-border pt-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-border pt-3 mt-3">
                    <div className="flex justify-between text-base font-semibold">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
