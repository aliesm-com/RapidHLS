import { createContext, useContext, useState, type ReactNode } from 'react'

type OutputMode = 'default' | 'sameAsInput' | 'custom'
type ConversionMode = 'to-hls' | 'from-hls'
type CodecMode = 'copy' | 'reencode'

const DEFAULT_OUTPUT_MODE: OutputMode = 'default'
const DEFAULT_SPLIT_TIME = '10'
const DEFAULT_QUALITY = 'medium'
const DEFAULT_CONVERSION_MODE: ConversionMode = 'to-hls'
const DEFAULT_OUTPUT_FORMAT = 'mp4'
const DEFAULT_CODEC_MODE: CodecMode = 'copy'

interface ConversionContextType {
  files: string[]
  outputName: string
  outputPath: string
  outputMode: OutputMode
  splitTime: string
  quality: string
  audioOnly: boolean
  ffmpegPath: string
  defaultOutputFromSettings: string
  isBulk: boolean
  conversionMode: ConversionMode
  outputFormat: string
  codecMode: CodecMode
  isConverting: boolean
  progress: number
  logs: string[]
  error: string | null
  success: boolean
  stopped: boolean
  outputDir?: string
  currentFile?: string
  completedFiles?: number
  totalFiles?: number
  startConversion: (config: ConversionConfig) => void
  updateProgress: (progress: number) => void
  addLog: (log: string) => void
  setConversionError: (error: string | null) => void
  setConversionSuccess: (success: boolean, outputDir?: string) => void
  setConversionStopped: () => void
  resetConversion: () => void
  setCurrentFile: (file: string) => void
  setCompletedFiles: (count: number) => void
}

interface ConversionConfig {
  files: string[]
  outputName: string
  outputPath: string
  outputMode: OutputMode
  splitTime: string
  quality: string
  audioOnly: boolean
  ffmpegPath: string
  defaultOutputFromSettings: string
  isBulk: boolean
  conversionMode?: ConversionMode
  outputFormat?: string
  codecMode?: CodecMode
}

const ConversionContext = createContext<ConversionContextType | undefined>(undefined)

export function ConversionProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<string[]>([])
  const [outputName, setOutputName] = useState('')
  const [outputPath, setOutputPath] = useState('')
  const [outputMode, setOutputMode] = useState<OutputMode>(DEFAULT_OUTPUT_MODE)
  const [splitTime, setSplitTime] = useState(DEFAULT_SPLIT_TIME)
  const [quality, setQuality] = useState(DEFAULT_QUALITY)
  const [audioOnly, setAudioOnly] = useState(false)
  const [ffmpegPath, setFfmpegPath] = useState('')
  const [defaultOutputFromSettings, setDefaultOutputFromSettings] = useState('')
  const [isBulk, setIsBulk] = useState(false)
  const [conversionMode, setConversionMode] = useState<ConversionMode>(DEFAULT_CONVERSION_MODE)
  const [outputFormat, setOutputFormat] = useState(DEFAULT_OUTPUT_FORMAT)
  const [codecMode, setCodecMode] = useState<CodecMode>(DEFAULT_CODEC_MODE)
  const [isConverting, setIsConverting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [logs, setLogs] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [outputDir, setOutputDir] = useState<string | undefined>(undefined)
  const [currentFile, setCurrentFileState] = useState<string | undefined>(undefined)
  const [completedFiles, setCompletedFilesState] = useState<number | undefined>(undefined)

  const startConversion = (config: ConversionConfig) => {
    setFiles(config.files)
    setOutputName(config.outputName)
    setOutputPath(config.outputPath)
    setOutputMode(config.outputMode)
    setSplitTime(config.splitTime)
    setQuality(config.quality)
    setAudioOnly(config.audioOnly)
    setFfmpegPath(config.ffmpegPath)
    setDefaultOutputFromSettings(config.defaultOutputFromSettings)
    setIsBulk(config.isBulk)
    setConversionMode(config.conversionMode ?? DEFAULT_CONVERSION_MODE)
    setOutputFormat(config.outputFormat ?? DEFAULT_OUTPUT_FORMAT)
    setCodecMode(config.codecMode ?? DEFAULT_CODEC_MODE)
    setIsConverting(true)
    setProgress(0)
    setLogs([])
    setError(null)
    setSuccess(false)
    setStopped(false)
    setOutputDir(undefined)
    setCurrentFileState(undefined)
    setCompletedFilesState(undefined)
  }

  const updateProgress = (newProgress: number) => {
    setProgress(newProgress)
  }

  const addLog = (log: string) => {
    setLogs((previousLogs) => [...previousLogs, log])
  }

  const setConversionError = (newError: string | null) => {
    setError(newError)
    setStopped(false)
    setSuccess(false)
    setIsConverting(false)
  }

  const setConversionSuccess = (newSuccess: boolean, newOutputDir?: string) => {
    setSuccess(newSuccess)
    setStopped(false)
    setError(null)
    setIsConverting(false)
    setOutputDir(newOutputDir)
  }

  const setConversionStopped = () => {
    setStopped(true)
    setError(null)
    setSuccess(false)
    setIsConverting(false)
  }

  const resetConversion = () => {
    setFiles([])
    setOutputName('')
    setOutputPath('')
    setOutputMode(DEFAULT_OUTPUT_MODE)
    setSplitTime(DEFAULT_SPLIT_TIME)
    setQuality(DEFAULT_QUALITY)
    setAudioOnly(false)
    setFfmpegPath('')
    setDefaultOutputFromSettings('')
    setIsBulk(false)
    setConversionMode(DEFAULT_CONVERSION_MODE)
    setOutputFormat(DEFAULT_OUTPUT_FORMAT)
    setCodecMode(DEFAULT_CODEC_MODE)
    setIsConverting(false)
    setProgress(0)
    setLogs([])
    setError(null)
    setSuccess(false)
    setStopped(false)
    setOutputDir(undefined)
    setCurrentFileState(undefined)
    setCompletedFilesState(undefined)
  }

  const setCurrentFile = (file: string) => {
    setCurrentFileState(file)
  }

  const setCompletedFiles = (count: number) => {
    setCompletedFilesState(count)
  }

  const value: ConversionContextType = {
    files,
    outputName,
    outputPath,
    outputMode,
    splitTime,
    quality,
    audioOnly,
    ffmpegPath,
    defaultOutputFromSettings,
    isBulk,
    conversionMode,
    outputFormat,
    codecMode,
    isConverting,
    progress,
    logs,
    error,
    success,
    stopped,
    outputDir,
    currentFile,
    completedFiles,
    totalFiles: files.length,
    startConversion,
    updateProgress,
    addLog,
    setConversionError,
    setConversionSuccess,
    setConversionStopped,
    resetConversion,
    setCurrentFile,
    setCompletedFiles,
  }

  return <ConversionContext.Provider value={value}>{children}</ConversionContext.Provider>
}

export function useConversion() {
  const context = useContext(ConversionContext)

  if (context === undefined) {
    throw new Error('useConversion must be used within a ConversionProvider')
  }

  return context
}
