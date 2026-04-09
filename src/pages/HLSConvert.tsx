import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConversion } from '@/contexts/ConversionContext'
import {
  ArrowLeft,
  Upload,
  Folder,
  ChevronDown,
  ChevronUp,
  Settings,
  Play,
  FileVideo,
  Layers,
  Zap,
  Copy,
  RefreshCw,
} from 'lucide-react'

const VIDEO_FORMATS = [
  { label: 'MP4', value: 'mp4', desc: 'Most compatible' },
  { label: 'MKV', value: 'mkv', desc: 'High quality container' },
  { label: 'MOV', value: 'mov', desc: 'Apple / Pro editors' },
  { label: 'AVI', value: 'avi', desc: 'Legacy format' },
  { label: 'WebM', value: 'webm', desc: 'Web optimized' },
]

const AUDIO_FORMATS = [
  { label: 'MP3', value: 'mp3', desc: 'Universal audio' },
  { label: 'AAC', value: 'aac', desc: 'High quality audio' },
  { label: 'FLAC', value: 'flac', desc: 'Lossless audio' },
]

export function HLSConvert() {
  const navigate = useNavigate()
  const conversion = useConversion()

  const [selectedFile, setSelectedFile] = useState('')
  const [tsCount, setTsCount] = useState<number | null>(null)
  const [outputFormat, setOutputFormat] = useState('mp4')
  const [outputName, setOutputName] = useState('')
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

  const handleSelectFile = async () => {
    if (!window.electronAPI) return
    const path = await window.electronAPI.openM3U8Dialog()
    if (!path) return

    setSelectedFile(path)
    const name = path.split(/[\\\/]/).pop()?.replace(/\.[^.]+$/, '') || ''
    setOutputName(name)

    // Count TS segments in same directory
    setTsCount(null)
    const result = await window.electronAPI.countTsSegments(path)
    if (result.success) {
      setTsCount(result.count)
    }
  }

  const handleSelectOutput = async () => {
    if (!window.electronAPI) return
    const path = await window.electronAPI.openFolderDialog()
    if (path) setOutputPath(path)
  }

  const handleConvert = () => {
    if (!selectedFile) return

    conversion.startConversion({
      files: [selectedFile],
      outputName: outputName || 'output',
      outputPath,
      outputMode,
      splitTime: '10',
      quality,
      audioOnly: false,
      ffmpegPath,
      defaultOutputFromSettings,
      isBulk: false,
      conversionMode: 'from-hls',
      outputFormat,
      codecMode,
    })

    navigate('/conversion')
  }

  const isAudioFormat = AUDIO_FORMATS.some((f) => f.value === outputFormat)

  return (
    <div className="min-h-full flex items-center justify-center p-8 py-12">
      <div className="w-full max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 mb-4">
            <FileVideo className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-slate-300">HLS Decoder</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
            HLS Decode
          </h1>
          <p className="text-lg text-slate-400">Convert M3U8 + TS segments to your desired format</p>
        </div>

        {/* Main Card */}
        <div className="relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-teal-500/5 to-transparent" />
          <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 rounded-2xl p-8 space-y-6">

            {/* M3U8 File Selection */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                Select M3U8 Playlist
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={selectedFile}
                  readOnly
                  placeholder="No M3U8 file selected"
                  className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-200 placeholder:text-slate-500 text-sm"
                />
                <button
                  onClick={handleSelectFile}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border-0 shadow-lg shadow-emerald-500/25 transition-all duration-200 text-white font-semibold flex items-center gap-2 text-sm"
                >
                  <Upload className="w-4 h-4" />
                  Browse
                </button>
              </div>

              {/* TS Segment Badge */}
              {selectedFile && (
                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition-all duration-300 ${
                  tsCount === null
                    ? 'bg-slate-800/30 border-slate-700/30 text-slate-500'
                    : tsCount === 0
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}>
                  <Layers className="w-4 h-4 flex-shrink-0" />
                  {tsCount === null ? (
                    <span>Scanning segments...</span>
                  ) : tsCount === 0 ? (
                    <span>⚠ No .ts segment files found in the same directory — conversion may fail</span>
                  ) : (
                    <span>
                      <span className="font-bold">{tsCount}</span> TS segment{tsCount !== 1 ? 's' : ''} detected in playlist directory
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Output Format */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-200">Output Format</label>

              {/* Video Formats */}
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Video</p>
                <div className="flex flex-wrap gap-2">
                  {VIDEO_FORMATS.map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setOutputFormat(fmt.value)}
                      title={fmt.desc}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                        outputFormat === fmt.value
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shadow-sm shadow-emerald-500/20'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-emerald-500/40 hover:text-slate-200'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio-only Formats */}
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Audio Only</p>
                <div className="flex flex-wrap gap-2">
                  {AUDIO_FORMATS.map((fmt) => (
                    <button
                      key={fmt.value}
                      onClick={() => setOutputFormat(fmt.value)}
                      title={fmt.desc}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                        outputFormat === fmt.value
                          ? 'bg-teal-500/20 border-teal-500/60 text-teal-300 shadow-sm shadow-teal-500/20'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-teal-500/40 hover:text-slate-200'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected format info */}
              <p className="text-xs text-slate-500">
                {[...VIDEO_FORMATS, ...AUDIO_FORMATS].find((f) => f.value === outputFormat)?.desc}
                {isAudioFormat && (
                  <span className="ml-2 px-2 py-0.5 rounded bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs">
                    Audio only — video stream will be discarded
                  </span>
                )}
              </p>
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
                    <p className="text-xs text-slate-500 mt-0.5">Fast, no quality loss — just remux</p>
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
                    <p className="text-xs text-slate-500 mt-0.5">Control quality, fix compatibility</p>
                  </div>
                </button>
              </div>

              {/* Quality — only shown when re-encode is selected */}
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
                  <p className="text-xs text-slate-500">
                    {quality === 'low' && 'CRF 28 / 96k audio — smaller file size'}
                    {quality === 'medium' && 'CRF 23 / 192k audio — balanced'}
                    {quality === 'high' && 'CRF 18 / 320k audio — best quality'}
                  </p>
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
                {/* Output Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Output File Name</label>
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    placeholder="output"
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all duration-200 text-sm"
                  />
                </div>

                {/* Output Path Mode */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Output Location</label>
                  <select
                    value={outputMode}
                    onChange={(e) => setOutputMode(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all duration-200 text-sm"
                  >
                    <option value="default">Use Default Output Path</option>
                    <option value="sameAsInput">Same Folder as M3U8 File</option>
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
              disabled={!selectedFile}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-base shadow-lg shadow-emerald-500/25 transition-all duration-300 flex items-center justify-center gap-3 group"
            >
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              Decode HLS to {outputFormat.toUpperCase()}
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
