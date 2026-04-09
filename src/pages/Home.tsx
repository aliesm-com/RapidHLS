import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { FileVideo, FolderOpen, Zap, ArrowRight, ArrowLeft } from 'lucide-react'

export function Home() {
  const navigate = useNavigate()

  useEffect(() => {
    const settings = localStorage.getItem('rapidhls-settings')
    if (!settings) {
      navigate('/settings')
    }
  }, [navigate])

  return (
    <div className="min-h-full flex items-center justify-center p-8 py-12">
      <div className="w-full max-w-4xl space-y-12">
        {/* Hero */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 mb-4">
            <Zap className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-slate-300">Fast & Reliable Video Conversion</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            RapidHLS Converter
          </h1>
          <p className="text-lg text-slate-400">Convert to HLS or decode HLS back to any format</p>
        </div>

        {/* Section: Convert TO HLS */}
        <div className="space-y-4">
          {/* Section Label */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
              <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Convert to HLS</span>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-blue-500/20 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Single Convert Card */}
            <button
              onClick={() => navigate('/single-convert')}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-blue-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 group-hover:border-blue-500/50 rounded-2xl p-7 transition-all duration-500">
                <div className="mb-5 inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 group-hover:from-blue-500/30 group-hover:to-blue-600/20 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <FileVideo className="w-10 h-10 text-blue-400 group-hover:text-blue-300 transition-colors duration-500" strokeWidth={1.5} />
                </div>
                <div className="space-y-2 text-left">
                  <h3 className="text-xl font-bold text-slate-100 group-hover:text-white transition-colors duration-300">
                    Single Convert
                  </h3>
                  <p className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300 text-sm leading-relaxed">
                    Convert one video file to HLS format quickly
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-blue-400 group-hover:gap-3 transition-all duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* Bulk Convert Card */}
            <button
              onClick={() => navigate('/bulk-convert')}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-purple-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 group-hover:border-purple-500/50 rounded-2xl p-7 transition-all duration-500">
                <div className="mb-5 inline-flex p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-600/10 group-hover:from-purple-500/30 group-hover:to-purple-600/20 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <FolderOpen className="w-10 h-10 text-purple-400 group-hover:text-purple-300 transition-colors duration-500" strokeWidth={1.5} />
                </div>
                <div className="space-y-2 text-left">
                  <h3 className="text-xl font-bold text-slate-100 group-hover:text-white transition-colors duration-300">
                    Bulk Convert
                  </h3>
                  <p className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300 text-sm leading-relaxed">
                    Process multiple video files at once to save time
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-purple-400 group-hover:gap-3 transition-all duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Section: Decode FROM HLS */}
        <div className="space-y-4">
          {/* Section Label */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Decode from HLS</span>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-500/20 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* HLS Single Decode Card */}
            <button
              onClick={() => navigate('/hls-convert')}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 via-emerald-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 group-hover:border-emerald-500/50 rounded-2xl p-7 transition-all duration-500">
                <div className="mb-5 inline-flex p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/10 group-hover:from-emerald-500/30 group-hover:to-teal-600/20 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <FileVideo className="w-10 h-10 text-emerald-400 group-hover:text-emerald-300 transition-colors duration-500" strokeWidth={1.5} />
                </div>
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-100 group-hover:text-white transition-colors duration-300">
                      HLS Decode
                    </h3>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                      M3U8 → MP4
                    </span>
                  </div>
                  <p className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300 text-sm leading-relaxed">
                    Convert a single M3U8 playlist + TS segments to any format
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-emerald-400 group-hover:gap-3 transition-all duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>

            {/* HLS Bulk Decode Card */}
            <button
              onClick={() => navigate('/hls-bulk-convert')}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-teal-600/20 via-teal-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 group-hover:border-teal-500/50 rounded-2xl p-7 transition-all duration-500">
                <div className="mb-5 inline-flex p-4 rounded-2xl bg-gradient-to-br from-teal-500/20 to-cyan-600/10 group-hover:from-teal-500/30 group-hover:to-cyan-600/20 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                  <FolderOpen className="w-10 h-10 text-teal-400 group-hover:text-teal-300 transition-colors duration-500" strokeWidth={1.5} />
                </div>
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-100 group-hover:text-white transition-colors duration-300">
                      Bulk HLS Decode
                    </h3>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-500/15 border border-teal-500/30 text-teal-400">
                      Batch
                    </span>
                  </div>
                  <p className="text-slate-400 group-hover:text-slate-300 transition-colors duration-300 text-sm leading-relaxed">
                    Decode multiple M3U8 playlists to your chosen format at once
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-teal-400 group-hover:gap-3 transition-all duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

