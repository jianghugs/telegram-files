import { useEffect, useMemo, useState } from "react";
import {
  type DownloadStatus,
  type FileFilter,
  type SortFields,
  type TelegramFile,
  type Thumbnail,
  type TransferStatus,
} from "@/lib/types";
import useSWR from "swr";
import { useWebsocket } from "@/hooks/use-websocket";
import { WebSocketMessageType } from "@/lib/websocket-types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useDebounce, useDebouncedCallback } from "use-debounce";
import { useDownloadSpeeds } from "@/hooks/use-download-speeds";

const DEFAULT_FILTERS: FileFilter = {
  search: "",
  type: "media",
  downloadStatus: undefined,
  transferStatus: undefined,
  offline: false,
  seedOnly: false,
  tags: [],
};

const PAGE_SIZE = 50;

type FileResponse = {
  files: TelegramFile[];
  count: number;
  nextFromMessageId: number;
  nextSeedOffset?: number;
  hasMore?: boolean;
};

export function useFiles(
  accountId: string,
  chatId: string,
  messageThreadId?: number,
  link?: string,
) {
  const noAccountSpecified = accountId === "-1" && chatId === "-1";
  const url = noAccountSpecified
    ? "/files"
    : `/telegram/${accountId}/chat/${chatId}/files`;
  const { lastJsonMessage } = useWebsocket();
  const [latestFilesStatus, setLatestFileStatus] = useState<
    Record<
      string,
      {
        fileId: number;
        downloadStatus: DownloadStatus;
        localPath?: string;
        completionDate?: number;
        downloadedSize: number;
        transferStatus?: TransferStatus;
        thumbnailFile?: Thumbnail;
        torrentStatus?: string;
        sharedByMe?: boolean;
        shareStatus?: TelegramFile["shareStatus"];
        sharedSourceId?: string;
        sharedResourceId?: string;
        shareTitle?: string;
        shareDescription?: string | null;
        shareTags?: string[];
        shareCategory?: string | null;
        shareAccessScope?: TelegramFile["shareAccessScope"];
        sharePublicMessageUrl?: string | null;
        shareErrorCode?: string;
        tags?: string;
        removed?: boolean;
      }
    >
  >({});
  const [filters, setFilters, clearFilters] = useLocalStorage<FileFilter>(
    "telegramFileListFilter",
    { ...DEFAULT_FILTERS, offline: noAccountSpecified },
  );
  const [page, setPage] = useState(1);
  const downloadSpeeds = useDownloadSpeeds();
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    page: String(page),
    ...(filters.search && {
      search: window.encodeURIComponent(filters.search),
    }),
    ...(filters.type && { type: filters.type }),
    ...(filters.downloadStatus && { downloadStatus: filters.downloadStatus }),
    ...(filters.transferStatus && { transferStatus: filters.transferStatus }),
    ...(filters.offline && { offline: "true" }),
    ...(noAccountSpecified && filters.seedOnly && { seedOnly: "true" }),
    ...(Array.isArray(filters.tags) && filters.tags.length > 0 && {
      tags: filters.tags.join(","),
    }),
    ...(messageThreadId && { messageThreadId: messageThreadId.toString() }),
    ...(link && { link: window.encodeURIComponent(link) }),
    ...(filters.dateType && { dateType: filters.dateType }),
    ...(Array.isArray(filters.dateRange) &&
      filters.dateRange.length > 0 && { dateRange: filters.dateRange.join(",") }),
    ...(Array.isArray(filters.sizeRange) &&
      filters.sizeRange.length > 0 && { sizeRange: filters.sizeRange.join(",") }),
    ...(filters.sizeUnit && { sizeUnit: filters.sizeUnit }),
  });

  const {
    data,
    isLoading,
    isValidating,
    error,
    mutate,
  } = useSWR<FileResponse, Error>(`${url}?${params.toString()}`, {
    keepPreviousData: true,
  });

  // Files that are downloading right now; pinned to the top of the first page.
  const { data: downloadingData } = useSWR<FileResponse>(
    `/files?downloadStatus=downloading&limit=${PAGE_SIZE}`,
  );

  const [debounceLoading] = useDebounce(isLoading || isValidating, 500, {
    leading: true,
    maxWait: 1000,
  });

  // A thumbnail finished downloading in the background; refetch so the list picks up the
  // crisp thumbnailFile. Debounced to coalesce the bursts that happen while browsing.
  const debouncedThumbnailRefetch = useDebouncedCallback(() => {
    void mutate();
  }, 1500);

  useEffect(() => {
    if (lastJsonMessage?.type !== WebSocketMessageType.FILE_STATUS) {
      return;
    }
    const data = lastJsonMessage.data as {
      fileId: number;
      uniqueId: string;
      downloadStatus: DownloadStatus;
      localPath: string;
      completionDate: number;
      downloadedSize: number;
      transferStatus?: TransferStatus;
      thumbnailFile?: Thumbnail;
      torrentStatus?: string;
      removed?: boolean;
      type?: string;
      sharedByMe?: boolean;
      shareStatus?: TelegramFile["shareStatus"];
      sharedSourceId?: string;
      sharedResourceId?: string;
      shareTitle?: string;
      shareDescription?: string | null;
      shareTags?: string[];
      shareCategory?: string | null;
      shareAccessScope?: TelegramFile["shareAccessScope"];
      sharePublicMessageUrl?: string | null;
      shareErrorCode?: string;
    };

    if (data.type === "thumbnail") {
      debouncedThumbnailRefetch();
      return;
    }

    if (data.removed) {
      setLatestFileStatus((prev) => ({
        ...prev,
        [data.uniqueId]: {
          fileId: data.fileId,
          downloadStatus: "idle",
          localPath: undefined,
          completionDate: undefined,
          downloadedSize: 0,
          transferStatus: "idle",
          removed: true,
        },
      }));
      return;
    }

    setLatestFileStatus((prev) => ({
      ...prev,
      [data.uniqueId]: {
        fileId: data.fileId,
        downloadStatus:
          data.downloadStatus ?? prev[data.uniqueId]?.downloadStatus,
        localPath: data.localPath ?? prev[data.uniqueId]?.localPath,
        completionDate:
          data.completionDate ?? prev[data.uniqueId]?.completionDate,
        downloadedSize:
          data.downloadedSize ?? prev[data.uniqueId]?.downloadedSize,
        transferStatus:
          data.transferStatus ?? prev[data.uniqueId]?.transferStatus,
        thumbnailFile: data.thumbnailFile ?? prev[data.uniqueId]?.thumbnailFile,
        torrentStatus: data.torrentStatus ?? prev[data.uniqueId]?.torrentStatus,
        sharedByMe: data.sharedByMe ?? prev[data.uniqueId]?.sharedByMe,
        shareStatus: data.shareStatus ?? prev[data.uniqueId]?.shareStatus,
        sharedSourceId:
          data.sharedSourceId ?? prev[data.uniqueId]?.sharedSourceId,
        sharedResourceId:
          data.sharedResourceId ?? prev[data.uniqueId]?.sharedResourceId,
        shareTitle: data.shareTitle ?? prev[data.uniqueId]?.shareTitle,
        shareDescription:
          data.shareDescription ?? prev[data.uniqueId]?.shareDescription,
        shareTags: data.shareTags ?? prev[data.uniqueId]?.shareTags,
        shareCategory:
          data.shareCategory ?? prev[data.uniqueId]?.shareCategory,
        shareAccessScope:
          data.shareAccessScope ?? prev[data.uniqueId]?.shareAccessScope,
        sharePublicMessageUrl:
          data.sharePublicMessageUrl ??
          prev[data.uniqueId]?.sharePublicMessageUrl,
        shareErrorCode:
          data.shareErrorCode ?? prev[data.uniqueId]?.shareErrorCode,
      },
    }));
  }, [debouncedThumbnailRefetch, lastJsonMessage]);

  useEffect(() => {
    if (noAccountSpecified && !filters.offline) {
      setFilters((prev) => ({
        ...DEFAULT_FILTERS,
        ...prev,
        offline: true,
      }));
    }
  }, [filters.offline, noAccountSpecified, setFilters]);

  const files = useMemo(() => {
    const files: TelegramFile[] = [];
    const seenUniqueIds = new Set<string>();
    const append = (file: TelegramFile) => {
        if (seenUniqueIds.has(file.uniqueId)) return;
        if (file.originalDeleted && latestFilesStatus[file.uniqueId]?.removed) {
          return;
        }
        const merged = {
          ...file,
          id: latestFilesStatus[file.uniqueId]?.fileId ?? file.id,
          tags: latestFilesStatus[file.uniqueId]?.tags ?? file.tags,
          downloadStatus:
            latestFilesStatus[file.uniqueId]?.downloadStatus ??
            file.downloadStatus,
          localPath:
            latestFilesStatus[file.uniqueId]?.localPath ?? file.localPath,
          completionDate:
            latestFilesStatus[file.uniqueId]?.completionDate ??
            file.completionDate,
          downloadedSize:
            latestFilesStatus[file.uniqueId]?.downloadedSize ??
            file.downloadedSize,
          transferStatus:
            latestFilesStatus[file.uniqueId]?.transferStatus ??
            file.transferStatus,
          thumbnailFile:
            latestFilesStatus[file.uniqueId]?.thumbnailFile ??
            file.thumbnailFile,
          torrentStatus:
            latestFilesStatus[file.uniqueId]?.torrentStatus ??
            file.torrentStatus,
          sharedByMe:
            latestFilesStatus[file.uniqueId]?.sharedByMe ?? file.sharedByMe,
          shareStatus:
            latestFilesStatus[file.uniqueId]?.shareStatus ?? file.shareStatus,
          sharedSourceId:
            latestFilesStatus[file.uniqueId]?.sharedSourceId ??
            file.sharedSourceId,
          sharedResourceId:
            latestFilesStatus[file.uniqueId]?.sharedResourceId ??
            file.sharedResourceId,
          shareTitle:
            latestFilesStatus[file.uniqueId]?.shareTitle ?? file.shareTitle,
          shareDescription:
            latestFilesStatus[file.uniqueId]?.shareDescription ??
            file.shareDescription,
          shareTags:
            latestFilesStatus[file.uniqueId]?.shareTags ?? file.shareTags,
          shareCategory:
            latestFilesStatus[file.uniqueId]?.shareCategory ??
            file.shareCategory,
          shareAccessScope:
            latestFilesStatus[file.uniqueId]?.shareAccessScope ??
            file.shareAccessScope,
          sharePublicMessageUrl:
            latestFilesStatus[file.uniqueId]?.sharePublicMessageUrl ??
            file.sharePublicMessageUrl,
          shareErrorCode:
            latestFilesStatus[file.uniqueId]?.shareErrorCode ??
            file.shareErrorCode,
        };
        // Live WebSocket updates can change a row's status after it was fetched. When a status
        // filter is active, drop rows that no longer match so the filtered view stays consistent
        // (otherwise e.g. a "downloading" filter keeps showing files that just completed).
        if (
          filters.downloadStatus &&
          merged.downloadStatus !== filters.downloadStatus
        ) {
          return;
        }
        if (
          filters.transferStatus &&
          merged.transferStatus !== filters.transferStatus
        ) {
          return;
        }
        files.push(merged);
        seenUniqueIds.add(file.uniqueId);
    };

    // Pin files that are downloading right now to the top of the first page.
    if (page === 1 && downloadingData?.files) {
      downloadingData.files
        .filter((file) => accountId === "-1" || file.telegramId === Number(accountId))
        .forEach(append);
    }

    (data?.files ?? []).forEach(append);

    const sortField = filters.sort;
    const sortOrder = filters.order ?? "desc";
    files.sort((a, b) => {
      // Always pin files that are downloading to the top.
      const aGroup = a.downloadStatus === "downloading" ? 0 : 1;
      const bGroup = b.downloadStatus === "downloading" ? 0 : 1;
      if (aGroup !== bGroup) return aGroup - bGroup;

      if (!sortField) return b.messageId - a.messageId;

      let cmp = 0;
      switch (sortField) {
        case "size":
          cmp = a.size - b.size;
          break;
        case "date":
          cmp = a.date - b.date;
          break;
        case "completion_date":
          cmp = (a.completionDate || 0) - (b.completionDate || 0);
          break;
        case "reaction_count":
          cmp = a.reactionCount - b.reactionCount;
          break;
        case "file_name":
          cmp = (a.fileName || a.caption || "").localeCompare(
            b.fileName || b.caption || "",
            undefined,
            { numeric: true, sensitivity: "base" },
          );
          break;
        case "type":
          cmp = (a.type || "").localeCompare(b.type || "", undefined, {
            sensitivity: "base",
          });
          break;
        case "speed":
          cmp = (downloadSpeeds[a.uniqueId] ?? 0) - (downloadSpeeds[b.uniqueId] ?? 0);
          break;
        default:
          cmp = a.messageId - b.messageId;
      }
      if (cmp === 0) cmp = b.messageId - a.messageId;
      return sortOrder === "asc" ? cmp : -cmp;
    });
    files.forEach((file, index) => {
      file.prev = files[index - 1];
      file.next = files[index + 1];
    });
    return files;
  }, [
    data,
    downloadingData,
    page,
    accountId,
    noAccountSpecified,
    latestFilesStatus,
    filters.downloadStatus,
    filters.transferStatus,
    filters.sort,
    filters.order,
    downloadSpeeds,
  ]);

  const totalPages = useMemo(() => {
    const count = data?.count;
    if (!count || count <= 0) return 1;
    return Math.max(1, Math.ceil(count / PAGE_SIZE));
  }, [data]);

  const hasMore = page < totalPages;

  const handleLoadMore = async () => {
    if (isLoading || isValidating || !hasMore || error) return;
    setPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleFilterChange = async (newFilters: FileFilter) => {
    if (
      Object.keys(newFilters).every(
        (key) =>
          newFilters[key as keyof FileFilter] ===
          filters[key as keyof FileFilter],
      )
    ) {
      return;
    }
    setFilters(newFilters);
    setPage(1);
  };

  const updateSort = async (sort: SortFields, order: "asc" | "desc") => {
    setFilters((prev) => ({ ...DEFAULT_FILTERS, ...prev, sort, order }));
    setPage(1);
  };

  const updateField = async (
    uniqueId: string,
    patch: Partial<TelegramFile>,
  ) => {
    setLatestFileStatus((prev) => {
      const existing = prev[uniqueId];
      const currentFile = data?.files.find((f) => f.uniqueId === uniqueId);
      return {
        ...prev,
        [uniqueId]: {
          fileId: patch.id ?? existing?.fileId ?? currentFile?.id ?? 0,
          downloadStatus:
            patch.downloadStatus ??
            existing?.downloadStatus ??
            currentFile?.downloadStatus ??
            "completed",
          localPath:
            patch.localPath ?? existing?.localPath ?? currentFile?.localPath,
          completionDate:
            patch.completionDate ??
            existing?.completionDate ??
            currentFile?.completionDate,
          downloadedSize:
            patch.downloadedSize ??
            existing?.downloadedSize ??
            currentFile?.downloadedSize ??
            0,
          transferStatus:
            patch.transferStatus ??
            existing?.transferStatus ??
            currentFile?.transferStatus,
          thumbnailFile:
            patch.thumbnailFile ??
            existing?.thumbnailFile ??
            currentFile?.thumbnailFile,
          torrentStatus:
            patch.torrentStatus ??
            existing?.torrentStatus ??
            currentFile?.torrentStatus,
          sharedByMe:
            patch.sharedByMe ?? existing?.sharedByMe ?? currentFile?.sharedByMe,
          shareStatus:
            patch.shareStatus ??
            existing?.shareStatus ??
            currentFile?.shareStatus,
          sharedSourceId:
            patch.sharedSourceId ??
            existing?.sharedSourceId ??
            currentFile?.sharedSourceId,
          sharedResourceId:
            patch.sharedResourceId ??
            existing?.sharedResourceId ??
            currentFile?.sharedResourceId,
          shareTitle:
            patch.shareTitle ?? existing?.shareTitle ?? currentFile?.shareTitle,
          shareDescription:
            patch.shareDescription ??
            existing?.shareDescription ??
            currentFile?.shareDescription,
          shareTags:
            patch.shareTags ?? existing?.shareTags ?? currentFile?.shareTags,
          shareCategory:
            patch.shareCategory ??
            existing?.shareCategory ??
            currentFile?.shareCategory,
          shareAccessScope:
            patch.shareAccessScope ??
            existing?.shareAccessScope ??
            currentFile?.shareAccessScope,
          sharePublicMessageUrl:
            patch.sharePublicMessageUrl ??
            existing?.sharePublicMessageUrl ??
            currentFile?.sharePublicMessageUrl,
          shareErrorCode:
            patch.shareErrorCode ??
            existing?.shareErrorCode ??
            currentFile?.shareErrorCode,
          tags: patch.tags ?? existing?.tags ?? currentFile?.tags,
        },
      };
    });
    await mutate((current) => {
      if (!current) return current;

      return {
        ...current,
        files: current.files.map((file) =>
          file.uniqueId === uniqueId ? { ...file, ...patch } : file,
        ),
      };
    }, false);
  };

  return {
    size: 1,
    files,
    filters,
    isLoading: debounceLoading,
    updateField,
    updateSort,
    handleFilterChange,
    clearFilters,
    handleLoadMore,
    hasMore,
    page,
    totalPages,
    pageSize: PAGE_SIZE,
    setPage,
    loadedCount: files.length,
    totalCount: data?.count,
  };
}
