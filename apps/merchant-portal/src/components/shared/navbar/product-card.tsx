import Link from "next/link";
import { ArrowRight, LucideIcon } from "lucide-react";

interface ProductCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export function ProductCard({ title, description, href, icon: Icon }: ProductCardProps) {
  return (
    <Link 
      href={href}
      className="group flex flex-col items-start gap-2 rounded-2xl p-4 hover:bg-muted-foreground/3 transition-colors"
    >
      <div className="flex items-center gap-2 font-normal text-xs text-foreground dark:text-gray-900/90">
        <Icon className="h-5 w-5 text-muted-foreground" />
        {title}
      </div>
      <p className="text-xs font-normal text-muted-foreground">
        {description}
      </p>
      <div className="mt-2 flex items-center text-xs font-normal text-[#2C9C67] opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0">
        Learn more <ArrowRight className="ml-1 h-3 w-3" />
      </div>
    </Link>
  );
}
