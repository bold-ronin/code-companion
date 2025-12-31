import { useState, useCallback } from "react";

export interface Version {
  id: string;
  timestamp: Date;
  files: Record<string, string>;
  description: string;
}

export const useVersionHistory = () => {
  const [versions, setVersions] = useState<Version[]>([]);
  const [currentVersionIndex, setCurrentVersionIndex] = useState<number>(-1);

  const saveVersion = useCallback((files: Record<string, string>, description: string) => {
    const newVersion: Version = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      files: { ...files },
      description,
    };

    setVersions(prev => {
      // If we're not at the latest version, truncate future versions
      const trimmed = currentVersionIndex >= 0 
        ? prev.slice(0, currentVersionIndex + 1) 
        : prev;
      return [...trimmed, newVersion];
    });
    
    setCurrentVersionIndex(prev => prev + 1);
    return newVersion.id;
  }, [currentVersionIndex]);

  const restoreVersion = useCallback((versionId: string): Record<string, string> | null => {
    const index = versions.findIndex(v => v.id === versionId);
    if (index === -1) return null;
    
    setCurrentVersionIndex(index);
    return { ...versions[index].files };
  }, [versions]);

  const goBack = useCallback((): Record<string, string> | null => {
    if (currentVersionIndex <= 0) return null;
    setCurrentVersionIndex(prev => prev - 1);
    return { ...versions[currentVersionIndex - 1].files };
  }, [currentVersionIndex, versions]);

  const goForward = useCallback((): Record<string, string> | null => {
    if (currentVersionIndex >= versions.length - 1) return null;
    setCurrentVersionIndex(prev => prev + 1);
    return { ...versions[currentVersionIndex + 1].files };
  }, [currentVersionIndex, versions]);

  const canGoBack = currentVersionIndex > 0;
  const canGoForward = currentVersionIndex < versions.length - 1;
  const currentVersion = currentVersionIndex >= 0 ? versions[currentVersionIndex] : null;

  return {
    versions,
    currentVersionIndex,
    currentVersion,
    canGoBack,
    canGoForward,
    saveVersion,
    restoreVersion,
    goBack,
    goForward,
  };
};
