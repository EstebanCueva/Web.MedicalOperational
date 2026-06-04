"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { PageHeader } from "./PageHeader";
import { DataTable } from "./DataTable";
import { StatusBadge } from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";

type GenericRecord = Record<string, string | number>;

export function ResourcePage({ title, description, data }: { title: string; description: string; data: GenericRecord[] }) {
  const columns = useMemo<ColumnDef<GenericRecord>[]>(() => {
    const keys = Object.keys(data[0] ?? {});
    return keys.map((key) => ({
      accessorKey: key,
      header: key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
      cell: ({ row }) => {
        const value = String(row.getValue(key));
        return key.toLowerCase() === "status" ? <StatusBadge status={value} /> : <span>{value}</span>;
      }
    }));
  }, [data]);

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <Button variant="outline"><Download className="h-4 w-4" /> Export</Button>
            <Button><Plus className="h-4 w-4" /> New</Button>
          </>
        }
      />
      <DataTable columns={columns} data={data} />
    </div>
  );
}
