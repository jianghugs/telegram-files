import { useWebsocket } from "@/hooks/use-websocket";
import { useEffect, useMemo, useState } from "react";
import { WebSocketMessageType } from "@/lib/websocket-types";
import type { TDFile, TelegramFile } from "@/lib/types";
import { env } from "@/env";
import { useDebounce } from "use-debounce";

export function useFileSpeed(file: TelegramFile) {
  const uniqueId = file.uniqueId;
  const { lastJsonMessage } = useWebsocket();
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadSpeed, setDownloadSpeed] = useState({
    speed: 0,
    lastDownloadedSize: 0,
    lastTimestamp: 0,
  });

  const [debounceSpeed] = useDebounce(downloadSpeed.speed, 300, {
    leading: true,
    maxWait: 1000,
  });

  const [debounceProgress] = useDebounce(downloadProgress, 100, {
    leading: true,
    maxWait: 1000,
  });

  const progress = useMemo(() => {
    const fileDownloadProgress =
      file.size > 0
        ? Math.min((file.downloadedSize / file.size) * 100, 100)
        : 0;
    if (file.downloadStatus === "downloading") {
      return debounceProgress > 0 ? debounceProgress : fileDownloadProgress;
    }
    if (file.downloadStatus === "paused") {
      return fileDownloadProgress;
    }
    return file.downloadStatus === "completed" ? 100 : 0;
  }, [file.downloadStatus, file.downloadedSize, file.size, debounceProgress]);

  useEffect(() => {
    if (
      lastJsonMessage !== null &&
      lastJsonMessage.type === WebSocketMessageType.FILE_UPDATE
    ) {
      const { file: tdFile } = lastJsonMessage.data as { file: TDFile };
      if (!tdFile.local || tdFile.remote?.uniqueId !== uniqueId) {
        return;
      }

      const timestamp = lastJsonMessage.timestamp;
      const size = tdFile.size === 0 ? tdFile.expectedSize : tdFile.size;
      const downloadedSize = tdFile.local.downloadedSize;

      if (size > 0) {
        setDownloadProgress((prev) => {
          return Math.max(Math.min((downloadedSize / size) * 100, 100), prev);
        });
      }

      setDownloadSpeed((prev) => {
        if (prev.lastTimestamp === 0) {
          return {
            speed: 0,
            lastTimestamp: timestamp,
            lastDownloadedSize: downloadedSize,
          };
        }
        const timeDiff = (timestamp - prev.lastTimestamp) / 1000;
        if (timeDiff <= 0 || downloadedSize <= prev.lastDownloadedSize) {
          return prev;
        }

        const speed = (downloadedSize - prev.lastDownloadedSize) / timeDiff;
        return {
          speed,
          lastTimestamp: timestamp,
          lastDownloadedSize: downloadedSize,
        };
      });
    }

    const interval = setInterval(() => {
      setDownloadSpeed((prev) => ({
        ...prev,
        speed: 0,
      }));
    }, 2000);

    return () => {
      clearInterval(interval);
    };
  }, [uniqueId, lastJsonMessage]);

  useEffect(() => {
    // Mock data
    if (env.NEXT_PUBLIC_MOCK_DATA) {
      const interval = setInterval(() => {
        setDownloadProgress((prev) => {
          return Math.min(prev + Math.random() * 10, 100);
        });
        setDownloadSpeed((_prev) => {
          return {
            speed: Math.random() * 1024 * 1024 * 10,
            lastDownloadedSize: 0,
            lastTimestamp: 0,
          };
        });
      }, 100);

      return () => {
        clearInterval(interval);
      };
    }
  }, []);

  return {
    downloadProgress: progress,
    downloadSpeed: debounceSpeed,
  };
}
