"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useWebsocket } from "@/hooks/use-websocket";
import { WebSocketMessageType } from "@/lib/websocket-types";
import type { TDFile } from "@/lib/types";

// A speed sample stops counting once no newer websocket frame arrived.
const SPEED_TTL_MS = 3000;
// How often the aggregated map is republished to subscribers.
const PUBLISH_INTERVAL_MS = 1000;

export type DownloadSpeeds = Record<string, number>;

const DownloadSpeedsContext = createContext<DownloadSpeeds>({});

interface SpeedSample {
  speed: number;
  at: number;
  lastDownloadedSize: number;
  lastTimestamp: number;
}

function sameSpeeds(a: DownloadSpeeds, b: DownloadSpeeds): boolean {
  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) return false;
  return aKeys.every((key) => a[key] === b[key]);
}

function nextSpeed(
  prev: SpeedSample,
  downloadedSize: number,
  timestamp: number,
): number {
  const timeDiff = (timestamp - prev.lastTimestamp) / 1000;
  if (timeDiff <= 0 || downloadedSize <= prev.lastDownloadedSize) {
    return prev.speed;
  }
  return (downloadedSize - prev.lastDownloadedSize) / timeDiff;
}

/**
 * Aggregates live per-file download speed (bytes per second) from websocket
 * frames so the file table can be sorted by speed. Rows still use their own
 * useFileSpeed() for rendering; this only mirrors the same deltas globally.
 */
export function DownloadSpeedsProvider({ children }: { children: ReactNode }) {
  const { lastJsonMessage } = useWebsocket();
  const samples = useRef<Record<string, SpeedSample>>({});
  const [speeds, setSpeeds] = useState<DownloadSpeeds>({});

  useEffect(() => {
    if (
      !lastJsonMessage ||
      lastJsonMessage.type !== WebSocketMessageType.FILE_UPDATE
    ) {
      return;
    }

    const { file } = lastJsonMessage.data as { file: TDFile };
    const uniqueId = file?.remote?.uniqueId;
    if (!uniqueId || !file.local) return;

    const timestamp = lastJsonMessage.timestamp;
    const downloadedSize = file.local.downloadedSize;
    const prev = samples.current[uniqueId];
    samples.current[uniqueId] = {
      speed: prev ? nextSpeed(prev, downloadedSize, timestamp) : 0,
      at: timestamp,
      lastDownloadedSize: downloadedSize,
      lastTimestamp: timestamp,
    };
  }, [lastJsonMessage]);

  useEffect(() => {
    const publish = () => {
      const now = Date.now();
      const next: DownloadSpeeds = {};
      for (const [uniqueId, sample] of Object.entries(samples.current)) {
        if (now - sample.at > SPEED_TTL_MS) {
          delete samples.current[uniqueId];
          continue;
        }
        if (sample.speed > 0) next[uniqueId] = sample.speed;
      }
      setSpeeds((prev) => (sameSpeeds(prev, next) ? prev : next));
    };

    publish();
    const timer = setInterval(publish, PUBLISH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <DownloadSpeedsContext.Provider value={speeds}>
      {children}
    </DownloadSpeedsContext.Provider>
  );
}

export function useDownloadSpeeds(): DownloadSpeeds {
  return useContext(DownloadSpeedsContext);
}
