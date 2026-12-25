import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Video, VideosData } from "../types";

interface DataContextValue {
  videos: Video[];
  generatedAt: string;
  loading: boolean;
  error: string;
}

const DataContext = createContext<DataContextValue>({
  videos: [], generatedAt: "", loading: true, error: "",
});

export function DataProvider({ children }: { children: ReactNode }) {
  const [videos, setVideos]         = useState<Video[]>([]);
  const [generatedAt, setGeneratedAt] = useState("");
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/videos_public.json`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<VideosData>; })
      .then((d)  => { setVideos(d.videos); setGeneratedAt(d.generated_at); setLoading(false); })
      .catch((e: Error) => { setError(e.message); setLoading(false); });
  }, []);

  return (
    <DataContext.Provider value={{ videos, generatedAt, loading, error }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
