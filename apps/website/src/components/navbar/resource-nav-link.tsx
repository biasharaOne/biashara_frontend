import Link from "next/link";
import { 
  NavigationMenuItem, 
  NavigationMenuTrigger, 
  NavigationMenuContent 
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";

interface NavLinkProps {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}

export function ResourceNavLink({ title, links }: NavLinkProps) {
  return (
    <NavigationMenuItem className="hidden md:flex">
      <NavigationMenuTrigger className="uppercase text-xs font-normal tracking-wider text-foreground hover:text-muted-foreground hover:bg-transparent data-[state=open]:text-muted-foreground bg-transparent data-[state=open]:bg-transparent rounded-none px-3">
        {title}
      </NavigationMenuTrigger>
      <NavigationMenuContent className="mt-4">
        <div className="w-auto p-4 rounded-xl min-w-[200px] flex flex-col gap-2">
          {links.map((link, index) => (
            <div key={link.href} className="flex flex-col">
              <Link href={link.href} className="text-xs font-normal hover:text-[#2C9C67] transition-colors py-1">
                {link.label}
              </Link>
              {index < links.length - 1}
            </div>
          ))}
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}
