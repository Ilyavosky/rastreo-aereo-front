"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { AppButton } from "@/shared/components/AppButton";
import { EmptyState, ErrorState } from "@/shared/components/Feedback";
import { ModalFrame } from "@/shared/components/ModalFrame";
import { Pill } from "@/shared/components/Pill";
import { TableSkeleton } from "@/shared/components/Skeletons";
import { CATALOGS, SIZE_CLASS, type CatalogKind } from "../config/catalogs";
import { useCatalog } from "../hooks/useCatalog";
import { CatalogForm } from "./CatalogForm";
import { CatalogTable } from "./CatalogTable";
import { CatalogTabs } from "./CatalogTabs";

export function CatalogView({ kind }: { kind: CatalogKind }) {
  const vm = useCatalog(kind);
  const catalog = CATALOGS[kind];
  const [size, setSize] = useState("all");
  const items = vm.data?.filter((item) => kind !== "drones" || size === "all" || item.sizeClass === size) ?? [];
  if (vm.error) return <ErrorState message={vm.error} onRetry={vm.reload} />;
  if (vm.isLoading || !vm.data) return <TableSkeleton />;

  return (
    <div className="flex flex-col gap-[18px] p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Catálogos</h1>
        <AppButton onPress={vm.openCreate}>
          <Plus className="size-4" /> {catalog.addLabel}
        </AppButton>
      </div>
      <CatalogTabs active={kind} />
      {kind === "drones" ? (
        <div className="flex flex-wrap gap-2">
          {[{ id: "all", label: "Todos" }, ...SIZE_CLASS].map((option) => (
            <Pill key={option.id} active={size === option.id} onClick={() => setSize(option.id)}>{option.label}</Pill>
          ))}
        </div>
      ) : null}
      {vm.deleteError ? <p role="alert" className="text-xs text-ra-red">{vm.deleteError}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="Sin registros">Agrega el primero con el botón de arriba.</EmptyState>
      ) : (
        <CatalogTable kind={kind} items={items} deletingId={vm.deletingId} onEdit={vm.openEdit} onDelete={vm.remove} />
      )}
      <ModalFrame title={vm.form?.item ? catalog.editLabel : catalog.addLabel} isOpen={Boolean(vm.form)} onClose={vm.closeForm}>
        {vm.form ? (
          <CatalogForm
            kind={kind}
            item={vm.form.item}
            onCancel={vm.closeForm}
            onSaved={() => {
              vm.closeForm();
              vm.reload();
            }}
          />
        ) : null}
      </ModalFrame>
    </div>
  );
}
