import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-4 mt-10">
      {page > 1 ? (
        <Button variant="outline" asChild>
          <Link href={`/?page=${page - 1}`}>← Previous</Link>
        </Button>
      ) : (
        <Button variant="outline" disabled>
          ← Previous
        </Button>
      )}

      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>

      {page < totalPages ? (
        <Button variant="outline" asChild>
          <Link href={`/?page=${page + 1}`}>Next →</Link>
        </Button>
      ) : (
        <Button variant="outline" disabled>
          Next →
        </Button>
      )}
    </div>
  );
}
