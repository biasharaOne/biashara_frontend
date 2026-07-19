import { Link } from '@/i18n/routing';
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
      <NavigationMenuTrigger className="uppercase text-xs font-normal tracking-wider text-white dark:text-gray-900 dark:hover:text-gray-900/90 hover:text-white/90 dark:data-[state=open]:text-gray-900/90 data-[state=open]:text-white/90 bg-transparent data-[state=open]:bg-transparent rounded-none px-3">
        {title}
      </NavigationMenuTrigger>
      <NavigationMenuContent className="mt-8">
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
