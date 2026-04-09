export interface ElectronAPI {
  minimizeWindow: () => void
  closeWindow: () => void
  openExternal: (url: string) => void
  openFileDialog: () => Promise<string | null>
  openMultipleFilesDialog: () => Promise<string[]>
  openFolderDialog: () => Promise<string | null>
  scanFolderForMedia: (folderPath: string) => Promise<{ success: boolean; files: string[]; error?: string }>
  openDirectory: (dirPath: string) => Promise<{ success: boolean; error?: string }>
  playHLS: (m3u8Path: string) => Promise<{ success: boolean; error?: string }>
  openM3U8Dialog: () => Promise<string | null>
  openMultipleM3U8Dialog: () => Promise<string[]>
  countTsSegments: (m3u8Path: string) => Promise<{ success: boolean; count: number; error?: string }>
  convertToHLS: (options: {
    inputFile: string
    outputName: string
    outputPath: string
    splitTime: string
    quality: string
    audioOnly: boolean
    ffmpegPath: string
  }) => Promise<{ success: boolean; outputDir?: string; error?: string }>
  convertFromHLS: (options: {
    inputFile: string
    outputName: string
    outputPath: string
    outputFormat: string
    codecMode: 'copy' | 'reencode'
    quality: string
    ffmpegPath: string
  }) => Promise<{ success: boolean; outputDir?: string; outputFile?: string; error?: string }>
  stopConversion: () => Promise<{ success: boolean; wasRunning: boolean; error?: string }>
  onConversionLog: (callback: (message: string) => void) => void
  onConversionProgress: (callback: (data: { file: string; time: string }) => void) => void
  removeConversionListeners: () => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
