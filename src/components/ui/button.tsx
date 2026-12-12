import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

const button = cva("button",{variants:{variant:{primary:"button-primary",secondary:"button-secondary",quiet:"button-quiet"}},defaultVariants:{variant:"secondary"}});
type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button> & {asChild?:boolean};
export function Button({asChild,variant,className,type="button",...props}:Props) {
  const Component = asChild ? Slot : "button";
  return <Component {...props} {...(!asChild && {type})} className={button({variant,className})}/>;
}
