import { cn } from "cn";
import type { ComponentProps } from "react";

import { isColorOption } from "@/lib/product";
import type { OptionGroupState } from "@/lib/product/types";

import { ColorPicker } from "./color-picker";
import { OptionPicker } from "./option-picker";

interface ProductInfoOptionsProps extends ComponentProps<"div"> {
  compact?: boolean;
  hideImages?: boolean;
  onSelectValue?: (optionName: string, value: string) => void;
  options: OptionGroupState[];
}

function ProductInfoOptions({
  compact = false,
  hideImages,
  onSelectValue,
  options,
  className,
  ...props
}: ProductInfoOptionsProps) {
  // Shopify emits a synthetic Title/Default Title option for products with no variant axes — hide it.
  const isShopifyDefaultOption = (opt: OptionGroupState) =>
    opt.name === "Title" && opt.values.length === 1 && opt.values[0]?.name === "Default Title";
  const isSingleValueOption = (opt: OptionGroupState) => opt.values.length === 1;
  const renderable = options.filter((opt) => !isShopifyDefaultOption(opt));
  if (renderable.length === 0) return null;

  const singleValueOptions = renderable.filter(isSingleValueOption);
  const colorOptions = renderable.filter((opt) => !isSingleValueOption(opt) && isColorOption(opt));
  const otherOptions = renderable.filter((opt) => !isSingleValueOption(opt) && !isColorOption(opt));
  return (
    <div data-slot="product-info-options" className={className} {...props}>
      <div className={cn("grid", compact ? "gap-2.5" : "gap-5")}>
        {singleValueOptions.map((option) => (
          <p key={option.name} className="text-sm font-medium text-foreground/70">
            {option.name}: <span className="text-foreground">{option.values[0]?.name}</span>
          </p>
        ))}

        {colorOptions.map((option) => (
          <ColorPicker
            key={option.name}
            hideImages={hideImages}
            onSelectValue={onSelectValue}
            option={option}
          />
        ))}

        {otherOptions.map((option) => (
          <OptionPicker
            compact={compact}
            key={option.name}
            onSelectValue={onSelectValue}
            option={option}
          />
        ))}
      </div>
    </div>
  );
}

interface ProductInfoDescriptionProps extends ComponentProps<"div"> {
  descriptionHtml: string;
}

function ProductInfoDescription({
  descriptionHtml,
  className,
  ...props
}: ProductInfoDescriptionProps) {
  if (!descriptionHtml) return null;
  return (
    <div data-slot="product-info-description" className={className} {...props}>
      <p className="pb-3 text-xs font-semibold uppercase tracking-[0.15em]">Description</p>
      <div
        className="prose prose-sm text-[13px] leading-6 text-foreground/60 [&_*]:!font-normal [&_*]:!text-foreground/60 [&_h1]:!text-xs [&_h1]:!font-semibold [&_h1]:!uppercase [&_h1]:!tracking-[0.15em] [&_h1]:!text-foreground [&_h2]:!text-xs [&_h2]:!font-semibold [&_h2]:!uppercase [&_h2]:!tracking-[0.15em] [&_h2]:!text-foreground [&_h3]:!text-xs [&_h3]:!font-semibold [&_h3]:!uppercase [&_h3]:!tracking-[0.15em] [&_h3]:!text-foreground"
        // oxlint-disable-next-line react/no-danger -- Product descriptions pass through sanitizeShopifyHtml when fetched.
        dangerouslySetInnerHTML={{ __html: descriptionHtml }}
      />
    </div>
  );
}

export { ProductInfoDescription, ProductInfoOptions };
