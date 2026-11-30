"use client";
import { t } from "@/lib/i18n/locale";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { SquareChevronLeft, WandSparkles } from "lucide-react";
import { useFiles } from "@/hooks/use-files";
import {
  getRowHeightPX,
  TableRowHeightSwitch,
  useRowHeightLocalStorage,
} from "@/components/table-row-height-switch";
import TableColumnFilter, {
  type Column,
} from "@/components/table-column-filter";
import { cn } from "@/lib/utils";
import FileNotFount from "@/components/file-not-found";
import FileRow from "@/components/file-row";
import { useVirtualizer } from "@tanstack/react-virtual";
import { type SortFields, type TelegramFile } from "@/lib/types";
import { isEqual } from "lodash";
import FileViewer from "@/components/file-viewer";
import FileFilters from "./file-filters";
import { Badge } from "@/components/ui/badge";
import FileBatchControl from "@/components/file-batch-control";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  applyColumnPreferences,
  type ColumnPreference,
} from "@/lib/column-preferences";
import { useShareEnabled } from "@/hooks/use-share-enabled";
import { TooltipWrapper } from "@/components/ui/tooltip";
import { DotmTriangle2 } from "@/components/ui/dotm-triangle-2";
import { nextSelection } from "@/lib/range-selection";

const COLUMNS: Column[] = [
  {
    id: "content",
    label: t("Content"),
    isVisible: true,
    className: "text-center",
  },
  { id: "type", label: t("Type"), isVisible: true, className: "w-16 text-center" },
  {
    id: "size",
    label: t("Size"),
    isVisible: true,
    className: "w-20 text-center",
  },
  {
    id: "source",
    label: t("Source"),
    isVisible: true,
    className: "w-20 text-center",
    tooltip: t("The file's original source and how it was downloaded"),
  },
  {
    id: "sharing",
    label: t("Sharing"),
    isVisible: true,
    className: "w-20 text-center",
    tooltip: t("The file's resource sharing and publication status"),
  },
  {
    id: "seeding",
    label: t("Seeding"),
    isVisible: true,
    className: "w-40 text-center",
    tooltip: t("qBittorrent seeding status, traffic speeds, share ratio and uploaded total"),
  },
  {
    id: "status",
    label: t("Status"),
    isVisible: true,
    className: "w-32 text-center",
  },
  {
    id: "speed",
    label: t("Speed"),
    isVisible: true,
    className: "w-20 text-center",
  },
  {
    id: "tags",
    label: t("Tags"),
    isVisible: false,
    className: "w-32",
  },
  {
    id: "extra",
    label: t("Extra"),
    isVisible: true,
    className: "flex-1 max-w-44 overflow-hidden lg:max-w-none",
  },
  {
    id: "actions",
    label: t("Actions"),
    isVisible: true,
    className: "w-36 min-w-36 text-center",
  },
];

const SORTABLE_COLUMNS: Partial<Record<string, SortFields>> = {
  content: "file_name",
  type: "type",
  size: "size",
  speed: "speed",
  extra: "date",
};

interface FileTableProps {
  accountId: string;
  chatId: string;
  messageThreadId?: number;
  link?: string;
}

export function FileTable({
  accountId,
  chatId,
  messageThreadId,
  link,
}: FileTableProps) {
  const [selectedFiles, setSelectedFiles] = useState<Set<number>>(new Set());
  // Row last clicked, the start of a Shift+click range.
  const lastSelectedFileId = useRef<number | null>(null);
  const tableParentRef = useRef<HTMLDivElement>(null);
  const shareEnabled = useShareEnabled();
  const defaultColumns = useMemo(() => {
    return COLUMNS.map((col) => {
      if (col.id === "source" || col.id === "sharing" || col.id === "seeding") {
        return { ...col, isVisible: shareEnabled };
      }
      return col;
    });
  }, [shareEnabled]);

  const [columnPreferences, setColumnPreferences] = useLocalStorage<
    ColumnPreference[]
  >("telegramFileListColumns", []);
  const columns = useMemo(
    () => applyColumnPreferences(defaultColumns, columnPreferences),
    [defaultColumns, columnPreferences],
  );
  const [rowHeight, setRowHeight] = useRowHeightLocalStorage(
    "telegramFileList",
    "m",
  );
  const useFilesProps = useFiles(accountId, chatId, messageThreadId, link);
  const {
    filters,
    updateField,
    updateSort,
    handleFilterChange,
    clearFilters,
    isLoading,
    files,
    page,
    totalPages,
    setPage,
  } = useFilesProps;
  const [currentViewFile, setCurrentViewFile] = useState<
    TelegramFile | undefined
  >();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [jumpPage, setJumpPage] = useState("");
  const handleHeaderSort = (field: SortFields) => {
    const currentSort = filters.sort;
    const currentOrder = filters.order ?? "desc";
    if (currentSort === field) {
      updateSort(field, currentOrder === "asc" ? "desc" : "asc");
    } else {
      updateSort(field, field === "size" || field === "date" ? "desc" : "asc");
    }
  };

  const rowVirtual = useVirtualizer({
    useFlushSync: false,
    count: files.length,
    getScrollElement: () => tableParentRef.current,
    estimateSize: (index) => {
      const file = files[index]!;
      const height = getRowHeightPX(rowHeight);

      if (
        file.downloadStatus === "idle" ||
        file.downloadStatus === "completed" ||
        file.size === 0
      ) {
        return height;
      }
      return height + 8;
    },
    paddingStart: 1,
    paddingEnd: 1,
  });
  const virtualItems = rowVirtual.getVirtualItems();

  useEffect(() => {
    rowVirtual.measure();
  }, [rowHeight, rowVirtual]);

  useEffect(() => {
    tableParentRef.current?.scrollTo({ top: 0 });
  }, [page]);

  useEffect(() => {
    if (files.length === 0 || !currentViewFile) {
      return;
    }
    const index = files.findIndex(
      (f) => f.id === currentViewFile.id || f.uniqueId === currentViewFile.uniqueId,
    );
    if (index === -1) {
      setCurrentViewFile(undefined);
      return;
    }
    const file = files[index]!;
    if (!isEqual(file, currentViewFile)) {
      setCurrentViewFile(file);
    }
  }, [currentViewFile, files]);

  const dynamicClass = useMemo(() => {
    switch (rowHeight) {
      case "s":
        return {
          content: "h-6 w-6",
          contentCell: "w-16",
        };
      case "m":
        return {
          content: "h-20 w-20",
          contentCell: "w-24",
        };
      case "l":
        return {
          content: "h-60 w-60",
          contentCell: "w-64",
        };
    }
  }, [rowHeight]);

  const handleSelectAll = () => {
    if (selectedFiles.size === files.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(files.map((file) => file.id)));
    }
  };

  const handleSelectFile = (fileId: number, shiftKey: boolean) => {
    setSelectedFiles(
      nextSelection(
        selectedFiles,
        files,
        fileId,
        lastSelectedFileId.current,
        shiftKey,
      ),
    );
    lastSelectedFileId.current = fileId;
  };

  return (
    <>
      <div className="mb-6 flex flex-col flex-wrap justify-between gap-2 md:flex-row">
        <div className="flex items-center gap-3">
          {messageThreadId && (
            <Button
              variant="link"
              onClick={() => {
                window.history.back();
              }}
            >
              <SquareChevronLeft className="h-4 w-4" />{t("Back")}</Button>
          )}
          {link ? (
            <Badge variant="outline" className="flex h-full bg-accent">
              <WandSparkles className="mr-2 h-4 w-4" />
              {link}
            </Badge>
          ) : (
            <>
              <Badge variant="outline" className="flex h-full bg-accent">
                {t(
                  filters.type
                    ? filters.type.charAt(0).toUpperCase() + filters.type.slice(1)
                    : "Media",
                )}
              </Badge>
              <FileFilters
                telegramId={accountId}
                chatId={chatId}
                filters={filters}
                onFiltersChange={handleFilterChange}
                clearFilters={clearFilters}
              />
            </>
          )}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            {t("Previous")}
          </Button>
          <span className="text-sm text-muted-foreground">
            {t("Page {page} / {total}", { page, total: totalPages })}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            {t("Next")}
          </Button>
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              const target = Number(jumpPage);
              if (
                Number.isFinite(target) &&
                target >= 1 &&
                target <= totalPages
              ) {
                setPage(target);
              }
              setJumpPage("");
            }}
          >
            <input
              className="h-8 w-16 rounded-md border bg-background px-2 text-center text-sm"
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              inputMode="numeric"
              aria-label={t("Jump to page")}
            />
            <Button type="submit" variant="outline" size="sm">
              {t("Go")}
            </Button>
          </form>
          <TableColumnFilter
            columns={columns}
            onColumnConfigChange={(nextColumns) => {
              setColumnPreferences(
                nextColumns.map(({ id, isVisible }) => ({ id, isVisible })),
              );
            }}
          />
          <TableRowHeightSwitch
            rowHeight={rowHeight}
            setRowHeightAction={setRowHeight}
          />
        </div>
      </div>
      {currentViewFile && (
        <FileViewer
          open={viewerOpen}
          onOpenChange={setViewerOpen}
          file={currentViewFile}
          onFileChange={(newFile) => {
            setCurrentViewFile(newFile);
            void updateField(newFile.uniqueId, { tags: newFile.tags });
          }}
          {...useFilesProps}
        />
      )}
      <div className="h-[calc(100vh-13rem)] space-y-4 overflow-hidden">
        <FileBatchControl
          files={files}
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          updateField={updateField}
        />

        <div
          className="no-scrollbar relative h-full overflow-auto rounded-md border"
          ref={tableParentRef}
        >
          <div className="sticky top-0 z-20 flex h-10 items-center border-b bg-background/90 text-sm text-muted-foreground backdrop-blur-sm">
            <div className="w-[30px] text-center">
              <Checkbox
                checked={selectedFiles.size === files.length}
                onCheckedChange={handleSelectAll}
              />
            </div>
            {columns.map((col) =>
              col.isVisible ? (
                <div
                  key={col.id}
                  suppressHydrationWarning
                  className={cn(
                    col.className ?? "",
                    col.id === "content" ? dynamicClass.contentCell : "",
                  )}
                >
                  {col.tooltip ? (
                    <TooltipWrapper content={col.tooltip ? t(col.tooltip) : undefined}>
                      <span className="cursor-help border-b border-dotted border-muted-foreground/60">
                        {t(col.label)}
                      </span>
                    </TooltipWrapper>
                  ) : SORTABLE_COLUMNS[col.id] ? (
                    <button
                      type="button"
                      onClick={() => handleHeaderSort(SORTABLE_COLUMNS[col.id]!)}
                      className={cn(
                        "inline-flex items-center gap-0.5 transition-colors hover:text-foreground",
                        filters.sort === SORTABLE_COLUMNS[col.id] &&
                          "text-foreground",
                      )}
                    >
                      {t(col.label)}
                      <span className="text-[10px] leading-none">
                        {filters.sort === SORTABLE_COLUMNS[col.id]
                          ? filters.order === "asc"
                            ? "▲"
                            : "▼"
                          : "↕"}
                      </span>
                    </button>
                  ) : (
                    t(col.label)
                  )}
                </div>
              ) : null,
            )}
          </div>
          {isLoading && (
            <div className="sticky left-1/2 top-0 z-10 flex h-full w-full items-center justify-center bg-accent">
              <DotmTriangle2
                size={32}
                dotSize={4}
                speed={1.4}
                opacityBase={0.1}
                opacityMid={0.4}
                opacityPeak={0.95}
                ariaLabel={t("Loading files")}
              />
            </div>
          )}
          <div className="h-full">
            <div
              className={cn("relative w-full")}
              style={{ height: `${rowVirtual.getTotalSize()}px` }}
            >
              {files.length !== 0 &&
                virtualItems.map((virtualRow) => {
                  const file = files[virtualRow.index]!;
                  return (
                    <FileRow
                      index={virtualRow.index}
                      className={cn(
                        "absolute left-0 top-0 flex w-full items-center",
                      )}
                      style={{
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      ref={rowVirtual.measureElement}
                      file={file}
                      updateField={updateField}
                      checked={selectedFiles.has(file.id)}
                      onCheckedChange={(shiftKey) =>
                        handleSelectFile(file.id, shiftKey)
                      }
                      onFileClick={() => {
                        setCurrentViewFile(file);
                        setViewerOpen(true);
                      }}
                      properties={{
                        rowHeight: rowHeight,
                        dynamicClass,
                        columns,
                      }}
                      key={`${file.messageId}-${file.uniqueId}-${virtualRow.index}`}
                    />
                  );
                })}
            </div>
            {!isLoading && files.length === 0 && <FileNotFount />}
          </div>
        </div>
      </div>
    </>
  );
}
