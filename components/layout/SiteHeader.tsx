import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function SiteHeader() {
  return (
    <>
      <header className="bg-background">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-primary hover:text-primary/80 transition-colors">
            Popcorn Ridge
          </Link>
          <p className="text-sm text-muted-foreground hidden sm:block">Backyard Putting Green Journal</p>
        </div>
      </header>
      <Separator />
    </>
  );
}
