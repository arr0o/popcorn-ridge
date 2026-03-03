"use client";

import { useState, useTransition, useActionState } from "react";
import { addModerator, removeModerator } from "@/actions/moderators";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Moderator {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
}

interface ModeratorTableProps {
  moderators: Moderator[];
  currentUserId: string;
}

export function ModeratorTable({
  moderators,
  currentUserId,
}: ModeratorTableProps) {
  const [removeTarget, setRemoveTarget] = useState<Moderator | null>(null);
  const [isRemoving, startRemove] = useTransition();
  const [addState, addAction, isAdding] = useActionState(addModerator, null);

  const handleRemove = () => {
    if (!removeTarget) return;
    startRemove(async () => {
      try {
        await removeModerator(removeTarget.id);
        setRemoveTarget(null);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to remove moderator");
        setRemoveTarget(null);
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Existing moderators */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {moderators.map((mod) => (
              <TableRow key={mod.id}>
                <TableCell>
                  <span className="font-medium">{mod.name ?? "—"}</span>
                  {mod.id === currentUserId && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      You
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{mod.email}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(mod.createdAt).toLocaleDateString("en-US")}
                </TableCell>
                <TableCell className="text-right">
                  {mod.id !== currentUserId && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setRemoveTarget(mod)}
                      disabled={isRemoving}
                    >
                      Remove
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add moderator form */}
      <div className="bg-card rounded-lg border p-6">
        <h2 className="text-base font-semibold mb-4">Add Moderator</h2>

        {addState?.success && (
          <p className="text-sm text-primary bg-primary/10 border border-primary/30 rounded-md px-3 py-2 mb-4">
            Moderator added successfully.
          </p>
        )}
        {addState?.error && (
          <p className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2 mb-4">
            {addState.error}
          </p>
        )}

        <form action={addAction} className="space-y-4 max-w-sm">
          <div className="space-y-1.5">
            <Label htmlFor="add-email">Email</Label>
            <Input id="add-email" name="email" type="email" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="add-name">Name (optional)</Label>
            <Input id="add-name" name="name" type="text" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="add-password">Password</Label>
            <Input
              id="add-password"
              name="password"
              type="password"
              required
              minLength={8}
            />
          </div>
          <Button type="submit" disabled={isAdding}>
            {isAdding ? "Adding…" : "Add moderator"}
          </Button>
        </form>
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        title="Remove moderator"
        message={`Are you sure you want to remove ${removeTarget?.email}? They will lose access immediately.`}
        confirmLabel="Remove"
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
        isPending={isRemoving}
      />
    </div>
  );
}
