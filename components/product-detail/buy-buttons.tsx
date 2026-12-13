"use client";

import { getShopPayButtonUrl } from "@shopify/hydrogen";
import { cn } from "cn";
import { Loader2, MinusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { CartLineForm } from "@/components/cart/line-form";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/client";
import { formatPrice } from "@/lib/money";
import type { Money } from "@/lib/money/types";
import { getProductPurchaseOptions } from "@/lib/product";
import { useProductForm } from "@/lib/product/client";
import type { ProductFormVariant, SellingPlanAllocation } from "@/lib/product/types";

interface BuyButtonsProps {
  availableForSale?: boolean;
  bg?: string;
  buyWithShop?: boolean;
  fallbackVariant: ProductFormVariant | undefined;
  ink?: string;
  onAddToCart?: () => void;
  quantityPicker?: boolean;
}

export function BuyButtons({
  availableForSale = true,
  bg,
  buyWithShop = true,
  fallbackVariant,
  ink,
  onAddToCart,
  quantityPicker = true,
}: BuyButtonsProps) {
  const pillStyle = ink && bg ? { backgroundColor: ink, color: bg } : undefined;
  const { formProps, pending, register, selectedVariant: storeVariant } = useProductForm();
  const selectedVariant = storeVariant ?? fallbackVariant;
  const isSelectionUnresolved = !storeVariant;
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [purchaseOption, setPurchaseOption] = useState("");
  const { plans, selectedPlan } = getProductPurchaseOptions(selectedVariant, purchaseOption);
  const missingRequiredPlan = Boolean(selectedVariant?.requiresSellingPlan && !selectedPlan);
  const cartLines = useCart((state) => state.data.lines.nodes);
  const cartLine = cartLines.find((line) => line.merchandise?.id === selectedVariant?.id);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsBuyingNow(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);
  if (!selectedVariant) {
    return null;
  }
  const showBuyNow = buyWithShop && !selectedPlan && !selectedVariant.requiresSellingPlan;
  const requiresBundleConfiguration = selectedVariant.requiresBundleConfiguration;
  const isOutOfStock = !selectedVariant.availableForSale;
  // Keep href while buying: removing it during the click cancels the anchor's navigation.
  const buyNowUrl = getShopPayButtonUrl({
    disabled: isSelectionUnresolved || isOutOfStock || requiresBundleConfiguration || pending,
    variants: [{ id: selectedVariant.id, quantity }],
  });
  const getButtonText = () => {
    if (pending) return "Adding to Cart...";
    if (isSelectionUnresolved) return "Add to Cart";
    if (requiresBundleConfiguration) return "Choose bundle items";
    if (missingRequiredPlan) return "Subscription unavailable";
    if (isOutOfStock) return "Out of Stock";
    return "Add to Cart";
  };
  if (cartLine && cartLine.quantity > 0) {
    return (
      <div className="flex w-full items-stretch gap-[2px] md:mx-auto md:max-w-[720px] md:justify-self-center">
        {showBuyNow ? (
          <a
            href={buyNowUrl ?? undefined}
            aria-label="Buy now"
            className="flex min-h-14 min-w-0 flex-1 basis-0 items-center justify-center rounded-l-[2rem] rounded-r-md bg-foreground px-2 text-xs font-semibold uppercase tracking-wide text-background transition-[filter] duration-300 hover:brightness-110 active:brightness-95"
            style={pillStyle}
          >
            Buy now
          </a>
        ) : null}
        <CartLineForm
          lineId={cartLine.id}
          className={cn(
            "flex min-h-14 min-w-0 flex-1 basis-0 items-stretch overflow-hidden bg-foreground text-background",
            showBuyNow ? "rounded-l-md rounded-r-[2rem]" : "rounded-[2rem]",
          )}
          style={pillStyle}
        >
          {(lineRegister) => (
            <>
              {cartLine.quantity > 1 ? (
                <button
                  {...lineRegister("decrease")}
                  type="submit"
                  aria-label="Remove one"
                  disabled={cartLine.id.startsWith("optimistic:")}
                  className="flex w-12 cursor-pointer items-center justify-center"
                >
                  <MinusIcon className="size-4" />
                </button>
              ) : (
                <button
                  {...lineRegister("remove")}
                  type="submit"
                  aria-label="Remove from cart"
                  disabled={cartLine.id.startsWith("optimistic:")}
                  className="flex w-12 cursor-pointer items-center justify-center"
                >
                  <Trash2Icon className="size-4" />
                </button>
              )}
              <span
                aria-live="polite"
                className="flex flex-1 items-center justify-center text-xs font-medium uppercase tracking-[0.15em]"
              >
                <span key={cartLine.quantity} className="animate-roll-in inline-block">
                  {cartLine.quantity}
                </span>
                &nbsp;in cart
              </span>
              <button
                {...lineRegister("increase")}
                type="submit"
                aria-label="Add one more"
                disabled={cartLine.id.startsWith("optimistic:")}
                className="flex w-12 cursor-pointer items-center justify-center"
              >
                <PlusIcon className="size-4" />
              </button>
            </>
          )}
        </CartLineForm>
      </div>
    );
  }
  return (
    <form
      {...formProps({
        beforeSubmit: (event) => {
          if (
            isSelectionUnresolved ||
            isOutOfStock ||
            requiresBundleConfiguration ||
            missingRequiredPlan ||
            pending
          ) {
            event.preventDefault();
            return;
          }
          onAddToCart?.();
        },
      })}
      className="grid w-full gap-3 md:mx-auto md:max-w-[720px] md:justify-self-center"
    >
      <PurchaseOptions
        disabled={pending || isSelectionUnresolved}
        onSelect={setPurchaseOption}
        plans={plans}
        price={selectedVariant.price}
        requiresSellingPlan={selectedVariant.requiresSellingPlan}
        selectedPlan={selectedPlan}
      />
      <input type="hidden" name="sellingPlanId" value={selectedPlan?.sellingPlan.id ?? ""} />
      <input type="hidden" {...register("merchandiseId", {})} />
      <input type="hidden" {...register("quantity", { value: quantity })} />
      <div className="flex w-full items-stretch gap-[2px] md:mx-auto md:max-w-[720px] md:justify-self-center">
        {quantityPicker ? (
          <div
            aria-label="Item quantity"
            className="grid min-h-14 w-32 shrink-0 grid-cols-[3rem_2rem_3rem] rounded-l-[2rem] rounded-r-md ring-1 ring-current/30 ring-inset"
            role="group"
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              className="flex size-12 cursor-pointer items-center justify-center p-0 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={quantity === 1}
              onClick={() => setQuantity((currentQuantity) => Math.max(1, currentQuantity - 1))}
            >
              <MinusIcon className="size-4 shrink-0" />
            </button>
            <span
              aria-live="polite"
              className="flex h-12 w-8 items-center justify-center text-sm font-medium tabular-nums"
              role="status"
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              className="flex size-12 cursor-pointer items-center justify-center p-0 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={quantity === 99}
              onClick={() => setQuantity((currentQuantity) => Math.min(99, currentQuantity + 1))}
            >
              <PlusIcon className="size-4 shrink-0" />
            </button>
          </div>
        ) : null}
        {showBuyNow ? (
          <a
            aria-busy={isBuyingNow || undefined}
            aria-disabled={buyNowUrl ? undefined : true}
            aria-label="Buy now"
            className={cn(
              "flex min-h-14 min-w-0 flex-1 basis-0 cursor-pointer items-center justify-center rounded-r-md bg-foreground px-2 text-xs font-semibold uppercase tracking-wide text-background transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:text-sm aria-busy:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-[selection-unresolved=true]:aria-disabled:opacity-100",
              quantityPicker ? "rounded-l-md" : "rounded-l-[2rem]",
              !availableForSale && "invisible",
            )}
            data-selection-unresolved={isSelectionUnresolved}
            href={buyNowUrl ?? undefined}
            onClick={(event) => {
              if (!buyNowUrl || isBuyingNow) {
                event.preventDefault();
                return;
              }
              setIsBuyingNow(true);
            }}
            rel="nofollow"
            style={pillStyle}
          >
            {isBuyingNow ? <Loader2 className="size-4 animate-spin" /> : <span>Buy Now</span>}
          </a>
        ) : null}
        <Button
          {...register("addToCart", {})}
          data-selection-unresolved={isSelectionUnresolved && !pending}
          disabled={
            isSelectionUnresolved ||
            isOutOfStock ||
            requiresBundleConfiguration ||
            missingRequiredPlan ||
            pending
          }
          className={cn(
            "min-h-14 min-w-0 flex-1 basis-0 bg-foreground px-2 text-xs font-semibold uppercase tracking-wide text-background transition-[filter] duration-300 hover:brightness-110 active:brightness-95 md:text-sm justify-center data-[selection-unresolved=true]:disabled:opacity-100",
            showBuyNow || quantityPicker ? "rounded-l-md rounded-r-[2rem]" : "rounded-[2rem]",
          )}
          style={pillStyle}
        >
          {getButtonText()}
        </Button>
      </div>
    </form>
  );
}

interface PurchaseOptionsProps {
  disabled?: boolean;
  onSelect?: (id: string) => void;
  plans: SellingPlanAllocation[];
  price: Money;
  requiresSellingPlan: boolean;
  selectedPlan: SellingPlanAllocation | undefined;
}

export function PurchaseOptions({
  disabled = false,
  onSelect,
  plans,
  price,
  requiresSellingPlan,
  selectedPlan,
}: PurchaseOptionsProps) {
  const purchaseOptionId = useId();
  if (plans.length === 0) return null;

  return (
    <fieldset className="grid gap-2.5" disabled={disabled}>
      <legend className="pb-2.5 text-sm font-medium">Purchase options</legend>
      {[
        ...(!requiresSellingPlan ? [{ id: "", name: "One-time purchase", price }] : []),
        ...plans.map((allocation) => ({
          id: allocation.sellingPlan.id,
          name: allocation.sellingPlan.name,
          price: allocation.price,
        })),
      ].map((option) => (
        <label
          key={option.id}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border p-4 has-checked:border-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
          <input
            type="radio"
            name={purchaseOptionId}
            value={option.id}
            checked={(selectedPlan?.sellingPlan.id ?? "") === option.id}
            onChange={onSelect ? () => onSelect(option.id) : undefined}
            readOnly={!onSelect}
            className="size-4 cursor-pointer accent-foreground disabled:cursor-not-allowed"
          />
          <span className="flex flex-1 flex-wrap items-center justify-between gap-2.5 text-sm">
            <span>{option.name}</span>
            <span className="tabular-nums">{formatPrice(option.price)}</span>
          </span>
        </label>
      ))}
      {selectedPlan ? (
        <p className="text-sm text-muted-foreground">
          Recurring purchase.{" "}
          {selectedPlan.sellingPlan.description || "Subscription details are shown at checkout."}
        </p>
      ) : null}
    </fieldset>
  );
}
