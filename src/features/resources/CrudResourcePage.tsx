"use client";

import type React from "react";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Download, MoreVertical, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { ConfirmActionDialog } from "@/components/common/ConfirmActionDialog";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { RoleBadge } from "@/components/common/RoleBadge";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateResource, useCrudResource, useDeleteResource, useUpdateResource } from "@/hooks/useCrudResource";
import { formatValue, getRecordId, humanizeKey, type ApiRecord } from "@/lib/api-utils";
import type { ResourceConfig, ResourceFieldConfig } from "@/types/resource";

function getRecordFieldValue(record: ApiRecord | undefined, fieldName: string) {
  if (!record) return undefined;
  if (record[fieldName] !== undefined) return record[fieldName];
  const pascalName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
  if (record[pascalName] !== undefined) return record[pascalName];
  const lowerName = fieldName.toLowerCase();
  const match = Object.keys(record).find((key) => key.toLowerCase() === lowerName);
  return match ? record[match] : undefined;
}

function getInitialValues(config: ResourceConfig, record?: ApiRecord) {
  const values: ApiRecord = {};
  for (const field of config.fields) {
    if (field.createOnly && record) continue;
    const value = getRecordFieldValue(record, field.name);
    if (field.type === "boolean") values[field.name] = typeof value === "boolean" ? value : Boolean(value ?? true);
    else if (field.type === "date" && typeof value === "string") values[field.name] = value.substring(0, 10);
    else values[field.name] = value ?? "";
  }
  return values;
}

function coerceValue(field: ResourceFieldConfig, value: unknown) {
  if (field.type === "number") return value === "" || value === null || value === undefined ? null : Number(value);
  if (field.type === "boolean") return Boolean(value);
  return value;
}

function ResourceForm({ config, record, onCancel, onSaved }: { config: ResourceConfig; record?: ApiRecord; onCancel: () => void; onSaved: () => void }) {
  const [values, setValues] = useState<ApiRecord>(() => getInitialValues(config, record));
  const createMutation = useCreateResource(config);
  const updateMutation = useUpdateResource(config);
  const isEditing = Boolean(record);
  const isPending = createMutation.isPending || updateMutation.isPending;

  function setField(field: ResourceFieldConfig, value: unknown) {
    setValues((prev) => ({ ...prev, [field.name]: coerceValue(field, value) }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEditing && record) await updateMutation.mutateAsync({ original: record, values });
    else await createMutation.mutateAsync(values);
    onSaved();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {config.fields.filter((field) => !(field.createOnly && isEditing)).map((field) => {
        const value = values[field.name];
        return (
          <div className="space-y-2" key={field.name}>
            <Label>{field.label}{field.required ? " *" : ""}</Label>
            {field.type === "textarea" ? (
              <Textarea value={String(value ?? "")} placeholder={field.placeholder} required={field.required} onChange={(event) => setField(field, event.target.value)} />
            ) : field.type === "select" ? (
              <Select value={String(value ?? "")} required={field.required} placeholder={field.placeholder ?? `Select ${field.label.toLowerCase()}...`} options={field.options ?? []} onChange={(event) => setField(field, event.target.value)} />
            ) : field.type === "boolean" ? (
              <div className="flex h-11 items-center gap-3 rounded-xl border border-input bg-card px-3">
                <Switch checked={Boolean(value)} onCheckedChange={(checked) => setField(field, checked)} />
                <span className="text-sm text-muted-foreground">{Boolean(value) ? "Enabled" : "Disabled"}</span>
              </div>
            ) : (
              <Input type={field.type ?? "text"} value={String(value ?? "")} placeholder={field.placeholder} required={field.required} onChange={(event) => setField(field, event.target.value)} />
            )}
          </div>
        );
      })}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : isEditing ? "Save changes" : "Create"}</Button>
      </div>
    </form>
  );
}

function getColumns(data: ApiRecord[], config: ResourceConfig, onEdit: (record: ApiRecord) => void, onDelete: (record: ApiRecord) => void) {
  const hidden = new Set([...(config.hiddenColumns ?? []), "password", "passwordHash", "token", "refreshToken"]);
  const keys = Array.from(new Set(data.flatMap((record) => Object.keys(record)))).filter((key) => !hidden.has(key));
  const statusKeys = new Set(config.statusKeys ?? ["status", "isActive"]);

  const columns: ColumnDef<ApiRecord>[] = keys.map((key) => ({
    accessorKey: key,
    header: humanizeKey(key),
    cell: ({ row }) => {
      const value = row.original[key];
      const lowerKey = key.toLowerCase();
      if (lowerKey === "role") return <RoleBadge role={String(value ?? "")} />;
      if (statusKeys.has(key) || lowerKey.includes("status") || lowerKey === "isactive" || lowerKey === "isavailable") return <StatusBadge status={typeof value === "boolean" ? (value ? "Active" : "Inactive") : String(value ?? "")} />;
      return <span className="line-clamp-2 max-w-[260px]">{formatValue(value)}</span>;
    }
  }));

  columns.push({
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Button type="button" size="icon" variant="ghost" onClick={() => onEdit(row.original)} title="Edit">
          <Pencil className="h-4 w-4" />
        </Button>
        <ConfirmActionDialog
          trigger={<Button type="button" size="icon" variant="ghost" title="Delete"><Trash2 className="h-4 w-4 text-red-500" /></Button>}
          title={`Delete ${config.title.toLowerCase()} record?`}
          description="This will remove the selected record from your backend."
          confirmLabel="Delete"
          destructive
          onConfirm={() => onDelete(row.original)}
        />
        <MoreVertical className="h-4 w-4 text-muted-foreground" />
      </div>
    )
  });

  return columns;
}

export function CrudResourcePage({ config }: { config: ResourceConfig }) {
  const [query, setQuery] = useState("");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ApiRecord | undefined>();
  const resourceQuery = useCrudResource(config);
  const deleteMutation = useDeleteResource(config);

  const data = useMemo(() => resourceQuery.data ?? [], [resourceQuery.data]);
  const filtered = useMemo(() => {
    if (!query.trim()) return data;
    const keys = config.searchKeys?.length ? config.searchKeys : Array.from(new Set(data.flatMap((record) => Object.keys(record))));
    const term = query.toLowerCase();
    return data.filter((record) => keys.some((key) => String(record[key] ?? "").toLowerCase().includes(term)));
  }, [config.searchKeys, data, query]);

  const columns = useMemo(() => getColumns(filtered.length ? filtered : data, config, (record) => { setEditingRecord(record); setIsSheetOpen(true); }, async (record) => {
    const id = getRecordId(record);
    if (!id) return;
    await deleteMutation.mutateAsync(record);
  }), [config, data, deleteMutation, filtered]);

  function openCreate() {
    setEditingRecord(undefined);
    setIsSheetOpen(true);
  }

  function exportCsv() {
    const rows = filtered;
    if (!rows.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(","), ...rows.map((row) => keys.map((key) => JSON.stringify(row[key] ?? "")).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${config.key}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (resourceQuery.isLoading) return <LoadingState message={`Loading ${config.title.toLowerCase()} from backend...`} />;
  if (resourceQuery.isError) return <ErrorState title={`Could not load ${config.title}`} message="Verify that your API endpoint exists, the backend is running, JWT is valid, and CORS allows the frontend." />;

  return (
    <div>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            <Button variant="outline" onClick={() => resourceQuery.refetch()}><RefreshCw className="h-4 w-4" /> Refresh</Button>
            <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /> Export</Button>
            {!config.readOnly ? <Button onClick={openCreate}><Plus className="h-4 w-4" /> New</Button> : null}
          </>
        }
      />
      <Card className="mb-4 p-4">
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-10" placeholder={`Search ${config.title.toLowerCase()}...`} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </Card>
      {filtered.length ? <DataTable columns={columns} data={filtered} pageSize={10} /> : <EmptyState title={`No ${config.title.toLowerCase()} found`} description="There is no backend data for this page yet, or your search returned no results." />}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent title={editingRecord ? `Edit ${config.title}` : `New ${config.title}`}>
          <ResourceForm config={config} record={editingRecord} onCancel={() => setIsSheetOpen(false)} onSaved={() => setIsSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
