import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConversion } from '@/contexts/ConversionContext'
import {
  FolderOpen,
  ArrowLeft,
  Upload,
  Folder,
  ChevronDown,
  ChevronUp,
  Settings,
  Play,
  X,
  Layers,
  Copy,
  RefreshCw,
} from 'lucide-react'

const VIDEO_FORMATS = [
  { label: 'MP4', value: 'mp4' },
  { label: 'MKV', value: 'mkv' },
  { label: 'MOV', value: 'mov' },
  { label: 'AVI', value: 'avi' },
  { label: 'WebM', value: 'webm' },
]

const AUDIO_FORMATS = [
  { label: 'MP3', value: 'mp3' },
  { label: 'AAC', value: 'aac' },
  { label: 'FLAC', value: 'flac' },
]

export function HLSBulkConvert() {
  const navigate = useNavigate()
  const conversion = useConversion()

  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [outputFormat, setOutputFormat] = useState('mp4')
  const [outputPath, setOutputPath] = useState('')
  const [outputMode, setOutputMode] = useState<'default' | 'sameAsInput' | 'custom'>('default')
  const [codecMode, setCodecMode] = useState<'copy' | 'reencode'>('copy')
  const [quality, setQuality] = useState('medium')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [defaultOutputFromSettings, setDefaultOutputFromSettings] = useState('')
  const [ffmpegPath, setFfmpegPath] = useState('')

  useEffect(() => {
    const settings = localStorage.getItem('rapidhls-settings')
    if (settings) {
      try {
        const parsed = JSON.parse(settings)
        if (parsed.defaultOutputPath) setDefaultOutputFromSettings(parsed.defaultOutputPath)
        if (parsed.ffmpegPath) setFfmpegPath(parsed.ffmpegPath)
      } catch {
        // ignore
      }
    }
  }, [])

  const handleSelectFiles = async () => {
    if (!window.electronAPI) return
    const paths = await window.electronAPI.openMultipleM3U8Dialog()
    if (paths && paths.length > 0) {
      const newFiles = paths.filter((p) => !selectedFiles.includes(p))
      setSelectedFiles((prev) => [...prev, ...newFiles])
    }
  }

  const handleSelectOutput = async () => {
    if (!window.electronAPI) return
    const path = await window.electronAPI.openFolderDialog()
    if (path) setOutputPath(path)
  }

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleConvert = () => {
    if (selectedFiles.length === 0) return

    conversion.startConversion({
      files: selectedFiles,
      outputName: '',
      outputPath,
      outputMode,
      splitTime: '10',
      quality,
      audioOnly: false,
      ffmpegPath,
      defaultOutputFromSettings,
      isBulk: true,
      conversionMode: 'from-hls',
      outputFormat,
      codecMode,
    })

    navigate('/conversion')
  }

  const getFileName = (filePath: string) =>
    filePath.split(/[\\\/]/).pop() || filePath

  return (
    <div className="min-h-full flex items-center justify-center p-8 py-12">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 mb-4">
            <FolderOpen className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-slate-300">Batch HLS Decoder</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
            Bulk HLS Decode
          </h1>
          <p className="text-lg text-slate-400">Decode multiple M3U8 playlists at once</p>
        </div>

        {/* Main Card */}
        <div className="relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-teal-500/5 to-transparent" />
          <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 rounded-2xl p-8 space-y-6">

            {/* Add Files Button */}
            <button
              onClick={handleSelectFiles}
              className="w-full p-6 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 border-2 border-dashed border-slate-700/50 hover:border-emerald-500/50 transition-all duration-200 group"
            >
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors group-hover:scale-110 duration-300">
                  <Upload className="w-7 h-7 text-emerald-400" />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-slate-200 group-hover:text-white transition-colors">
                    Add M3U8 Playlists
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Click to select multiple .m3u8 files — make sure TS segments are in the same directory
                  </p>
                </div>
              </div>
            </button>

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    Selected Playlists ({selectedFiles.length})
                  </label>
                  <button
                    onClick={() => setSelectedFiles([])}
                    className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                  >
                    Clear all
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-2 p-4 rounded-xl bg-slate-800/20 border border-slate-700/30">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/30 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 h-5 flex-shrink-0 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm text-slate-200 truncate font-medium">
                            {getFileName(file)}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{file}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="ml-3 p-1.5 rounded-lg hover:bg-red-500/20 transition-colors flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5 text-slate-500 hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Output Format */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-200">Output Format</label>
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Video</p>
                <div className="flex flex-wrap gap-2">
                  {VIDEO_FORMATS.map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setOutputFormat(fmt.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                        outputFormat === fmt.value
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-emerald-500/40 hover:text-slate-200'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Audio Only</p>
                <div className="flex flex-wrap gap-2">
                  {AUDIO_FORMATS.map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setOutputFormat(fmt.value)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                        outputFormat === fmt.value
                          ? 'bg-teal-500/20 border-teal-500/60 text-teal-300'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-teal-500/40 hover:text-slate-200'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Codec Mode */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-200">Conversion Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setCodecMode('copy')}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${
                    codecMode === 'copy'
                      ? 'bg-emerald-500/10 border-emerald-500/50 ring-1 ring-emerald-500/30'
                      : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  <Copy className={`w-5 h-5 mt-0.5 flex-shrink-0 ${codecMode === 'copy' ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <div>
                    <p className={`text-sm font-semibold ${codecMode === 'copy' ? 'text-emerald-300' : 'text-slate-300'}`}>
                      Stream Copy
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Fast, no quality loss</p>
                  </div>
                </button>

                <button
                  onClick={() => setCodecMode('reencode')}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${
                    codecMode === 'reencode'
                      ? 'bg-teal-500/10 border-teal-500/50 ring-1 ring-teal-500/30'
                      : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  <RefreshCw className={`w-5 h-5 mt-0.5 flex-shrink-0 ${codecMode === 'reencode' ? 'text-teal-400' : 'text-slate-500'}`} />
                  <div>
                    <p className={`text-sm font-semibold ${codecMode === 'reencode' ? 'text-teal-300' : 'text-slate-300'}`}>
                      Re-encode
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Control quality</p>
                  </div>
                </button>
              </div>

              {codecMode === 'reencode' && (
                <div className="p-4 rounded-xl bg-teal-500/5 border border-teal-500/20 space-y-2">
                  <label className="text-sm font-medium text-slate-300">Quality Preset</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['low', 'medium', 'high'].map((q) => (
                      <button
                        key={q}
                        onClick={() => setQuality(q)}
                        className={`py-2 rounded-lg text-sm font-semibold border capitalize transition-all duration-200 ${
                          quality === q
                            ? 'bg-teal-500/20 border-teal-500/60 text-teal-300'
                            : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-teal-500/30'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Advanced Settings Toggle */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 border border-slate-700/50 transition-all duration-200 group"
            >
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-teal-400" />
                <span className="text-sm font-semibold text-slate-200">Output Settings</span>
              </div>
              {showAdvanced ? (
                <ChevronUp className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-slate-300 transition-colors" />
              )}
            </button>

            {showAdvanced && (
              <div className="space-y-4 p-6 rounded-xl bg-slate-800/20 border border-slate-700/30">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Output Location</label>
                  <select
                    value={outputMode}
                    onChange={(e) => setOutputMode(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all duration-200 text-sm"
                  >
                    <option value="default">Use Default Output Path</option>
                    <option value="sameAsInput">Same Folder as Each M3U8 File</option>
                    <option value="custom">Custom Path</option>
                  </select>
                </div>

                {outputMode === 'custom' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Custom Output Directory</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={outputPath}
                        onChange={(e) => setOutputPath(e.target.value)}
                        placeholder="Select custom output directory"
                        className="flex-1 px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all duration-200 text-sm"
                      />
                      <button
                        onClick={handleSelectOutput}
                        className="px-4 py-2.5 rounded-lg bg-slate-700/50 border border-slate-600/50 hover:bg-slate-600/50 transition-all duration-200"
                      >
                        <Folder className="w-4 h-4 text-slate-300" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Convert Button */}
            <button
              onClick={handleConvert}
              disabled={selectedFiles.length === 0}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-base shadow-lg shadow-emerald-500/25 transition-all duration-300 flex items-center justify-center gap-3 group"
            >
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              {selectedFiles.length === 0
                ? 'Add M3U8 files to start'
                : `Decode ${selectedFiles.length} Playlist${selectedFiles.length !== 1 ? 's' : ''} to ${outputFormat.toUpperCase()}`}
            </button>

            {/* Back */}
            <button
              onClick={() => navigate(-1)}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm text-slate-500 hover:text-slate-300 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
