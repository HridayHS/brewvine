import { cn } from "cn";
import type { ComponentProps } from "react";

import { DiscountBadge } from "@/components/product/discount-badge";
import { Price } from "@/components/product/price";
import { getDiscountPercent, isMarkedDown } from "@/lib/product";

interface ProductPriceProps extends ComponentProps<"div"> {
  amount: string;
  badge?: boolean;
  compareAtAmount?: string;
  currencyCode: string;
  priceClassName?: string;
}

export function ProductPrice({
  amount,
  badge = true,
  compareAtAmount,
  currencyCode,
  className,
  priceClassName,
  ...props
}: ProductPriceProps) {
  const markedDown = isMarkedDown(amount, compareAtAmount);
  const discountPercent = getDiscountPercent(amount, compareAtAmount);
  return (
    <div className={cn("flex items-center gap-2.5 flex-wrap", className)} {...props}>
      <Price
        amount={amount}
        currencyCode={currencyCode}
        className={priceClassName ?? "text-sm font-medium"}
      />
      {markedDown && (
        <Price
          amount={compareAtAmount}
          currencyCode={currencyCode}
          className={
            priceClassName
              ? "font-sans text-xl line-through text-inherit opacity-50"
              : "text-sm line-through text-foreground/35"
          }
        />
      )}
      {badge && discountPercent !== null ? <DiscountBadge percent={discountPercent} /> : null}
    </div>
  );
}
