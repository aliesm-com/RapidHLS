import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConversion } from '@/contexts/ConversionContext'
import { ConversionProgress } from '@/components/ConversionProgress'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Zap } from 'lucide-react'

const STOP_MESSAGE = 'Conversion stopped by user'

export function ConversionInProgress() {
  const navigate = useNavigate()
  const conversion = useConversion()
  const cancelRequestedRef = useRef(false)
  const stopFinalizedRef = useRef(false)
  const progressRef = useRef(conversion.progress)
  const [isStopping, setIsStopping] = useState(false)

  const setProgressValue = (value: number) => {
    progressRef.current = value
    conversion.updateProgress(value)
  }

  const isStopError = (err: { error?: string; stopped?: boolean } | null | undefined) => {
    return err?.stopped === true || err?.error === STOP_MESSAGE
  }

  const finalizeStopped = () => {
    if (stopFinalizedRef.current) {
      return
    }

    stopFinalizedRef.current = true
    setIsStopping(false)
    conversion.setConversionStopped()
    conversion.addLog(`\n■ ${STOP_MESSAGE}.\n`)
  }

  useEffect(() => {
    progressRef.current = conversion.progress
  }, [conversion.progress])

  useEffect(() => {
    cancelRequestedRef.current = false
    stopFinalizedRef.current = false

    if (conversion.files.length === 0) {
      navigate(-1)
      return
    }

    if (window.electronAPI) {
      window.electronAPI.onConversionLog((message) => {
        conversion.addLog(message)
      })

      window.electronAPI.onConversionProgress((data) => {
        conversion.setCurrentFile(data.file)
        setProgressValue(Math.min(progressRef.current + 5, 95))
      })

      const conversionStartTimeout = window.setTimeout(() => {
        void performConversion()
      }, 0)

      return () => {
        window.clearTimeout(conversionStartTimeout)
        window.electronAPI?.removeConversionListeners()
      }
    }
  }, [])

  const performConversion = async () => {
    if (!window.electronAPI) return

    try {
      if (conversion.conversionMode === 'from-hls') {
        if (conversion.isBulk) {
          await performBulkHLSConversion()
        } else {
          await performSingleHLSConversion()
        }
      } else {
        if (conversion.isBulk) {
          await performBulkConversion()
        } else {
          await performSingleConversion()
        }
      }
    } catch (err: any) {
      if (isStopError(err) || cancelRequestedRef.current) {
        finalizeStopped()
        return
      }

      setIsStopping(false)
      conversion.setConversionError(err.error || 'An unknown error occurred')
    }
  }

  const resolveOutputPath = (file: string) => {
    let finalOutputPath = ''
    if (conversion.outputMode === 'default') {
      finalOutputPath = conversion.defaultOutputFromSettings || ''
    } else if (conversion.outputMode === 'sameAsInput') {
      const lastSeparator = Math.max(file.lastIndexOf('\\'), file.lastIndexOf('/'))
      finalOutputPath = file.substring(0, lastSeparator)
    } else {
      finalOutputPath = conversion.outputPath
    }
    if (!finalOutputPath) {
      const lastSeparator = Math.max(file.lastIndexOf('\\'), file.lastIndexOf('/'))
      finalOutputPath = file.substring(0, lastSeparator)
    }
    return finalOutputPath
  }

  const performSingleConversion = async () => {
    if (!window.electronAPI) return
    const selectedFile = conversion.files[0]
    try {
      const finalOutputPath = resolveOutputPath(selectedFile)
      const result = await window.electronAPI.convertToHLS({
        inputFile: selectedFile,
        outputName: conversion.outputName || 'output',
        outputPath: finalOutputPath,
        splitTime: conversion.splitTime,
        quality: conversion.quality,
        audioOnly: conversion.audioOnly,
        ffmpegPath: conversion.ffmpegPath,
      })
      setProgressValue(100)
      conversion.setConversionSuccess(true, result.outputDir)
      conversion.addLog(`\n✓ Conversion completed successfully!`)
      conversion.addLog(`✓ Output saved to: ${result.outputDir}`)
    } catch (err: any) {
      if (isStopError(err) || cancelRequestedRef.current) {
        finalizeStopped()
        return
      }

      setIsStopping(false)
      conversion.setConversionError(err.error || 'Conversion failed')
      conversion.addLog(`\n✗ Conversion failed: ${err.error}`)
    }
  }

  const performBulkConversion = async () => {
    if (!window.electronAPI) return
    const totalFiles = conversion.files.length
    let successCount = 0

    for (let i = 0; i < conversion.files.length; i++) {
      if (cancelRequestedRef.current) {
        finalizeStopped()
        return
      }

      const file = conversion.files[i]
      const fileName = file.split(/[\\\/]/).pop()?.replace(/\.[^.]+$/, '') || `file_${i}`
      conversion.addLog(`\n=== Processing file ${i + 1}/${totalFiles}: ${fileName} ===\n`)
      conversion.setCurrentFile(file)
      const finalOutputPath = resolveOutputPath(file)

      try {
        const result = await window.electronAPI.convertToHLS({
          inputFile: file,
          outputName: fileName,
          outputPath: finalOutputPath,
          splitTime: conversion.splitTime,
          quality: conversion.quality,
          audioOnly: conversion.audioOnly,
          ffmpegPath: conversion.ffmpegPath,
        })
        successCount++
        conversion.setCompletedFiles(successCount)
        setProgressValue(Math.round(((i + 1) / totalFiles) * 100))
        conversion.addLog(`✓ File ${i + 1} completed: ${result.outputDir}\n`)
        if (i === conversion.files.length - 1) {
          conversion.setConversionSuccess(true, finalOutputPath)
        }
      } catch (err: any) {
        if (isStopError(err) || cancelRequestedRef.current) {
          finalizeStopped()
          return
        }

        conversion.addLog(`✗ File ${i + 1} failed: ${err.error}\n`)
      }
    }

    if (cancelRequestedRef.current) {
      finalizeStopped()
      return
    }

    conversion.setConversionSuccess(true)
    conversion.addLog(
      `\n✓ Batch conversion completed! ${successCount}/${totalFiles} files processed successfully.`
    )
  }

  const performSingleHLSConversion = async () => {
    if (!window.electronAPI) return
    const selectedFile = conversion.files[0]
    try {
      const finalOutputPath = resolveOutputPath(selectedFile)
      const result = await window.electronAPI.convertFromHLS({
        inputFile: selectedFile,
        outputName: conversion.outputName || 'output',
        outputPath: finalOutputPath,
        outputFormat: conversion.outputFormat,
        codecMode: conversion.codecMode,
        quality: conversion.quality,
        ffmpegPath: conversion.ffmpegPath,
      })
      setProgressValue(100)
      conversion.setConversionSuccess(true, result.outputDir)
      conversion.addLog(`\n✓ Conversion completed successfully!`)
      conversion.addLog(`✓ Output saved to: ${result.outputFile}`)
    } catch (err: any) {
      if (isStopError(err) || cancelRequestedRef.current) {
        finalizeStopped()
        return
      }

      setIsStopping(false)
      conversion.setConversionError(err.error || 'Conversion failed')
      conversion.addLog(`\n✗ Conversion failed: ${err.error}`)
    }
  }

  const performBulkHLSConversion = async () => {
    if (!window.electronAPI) return
    const totalFiles = conversion.files.length
    let successCount = 0

    for (let i = 0; i < conversion.files.length; i++) {
      if (cancelRequestedRef.current) {
        finalizeStopped()
        return
      }

      const file = conversion.files[i]
      const fileName = file.split(/[\\\/]/).pop()?.replace(/\.[^.]+$/, '') || `file_${i}`
      conversion.addLog(`\n=== Processing file ${i + 1}/${totalFiles}: ${fileName} ===\n`)
      conversion.setCurrentFile(file)
      const finalOutputPath = resolveOutputPath(file)

      try {
        const result = await window.electronAPI.convertFromHLS({
          inputFile: file,
          outputName: fileName,
          outputPath: finalOutputPath,
          outputFormat: conversion.outputFormat,
          codecMode: conversion.codecMode,
          quality: conversion.quality,
          ffmpegPath: conversion.ffmpegPath,
        })
        successCount++
        conversion.setCompletedFiles(successCount)
        setProgressValue(Math.round(((i + 1) / totalFiles) * 100))
        conversion.addLog(`✓ File ${i + 1} completed: ${result.outputFile}\n`)
        if (i === conversion.files.length - 1) {
          conversion.setConversionSuccess(true, finalOutputPath)
        }
      } catch (err: any) {
        if (isStopError(err) || cancelRequestedRef.current) {
          finalizeStopped()
          return
        }

        conversion.addLog(`✗ File ${i + 1} failed: ${err.error}\n`)
      }
    }

    if (cancelRequestedRef.current) {
      finalizeStopped()
      return
    }

    conversion.setConversionSuccess(true)
    conversion.addLog(
      `\n✓ Batch conversion completed! ${successCount}/${totalFiles} files processed successfully.`
    )
  }

  const handleBack = () => {
    conversion.resetConversion()
    navigate(-1)
  }

  const handleStop = async () => {
    if (!window.electronAPI || !conversion.isConverting || isStopping) {
      return
    }

    cancelRequestedRef.current = true
    setIsStopping(true)
    conversion.addLog('\n■ Stop requested. Waiting for current conversion to stop...\n')

    const result = await window.electronAPI.stopConversion()

    if (!result.success && result.wasRunning) {
      cancelRequestedRef.current = false
      setIsStopping(false)
      conversion.setConversionError(result.error || 'Failed to stop conversion')
      conversion.addLog(`\n✗ Failed to stop conversion: ${result.error || 'Unknown error'}\n`)
      return
    }

    if (!result.wasRunning) {
      finalizeStopped()
    }
  }

  const isFromHLS = conversion.conversionMode === 'from-hls'
  const isStopped = conversion.stopped

  return (
    <div className="min-h-full flex items-center justify-center p-8 py-12">
      <div className="w-full max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-4 ${
            isFromHLS
              ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/20'
              : 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20'
          }`}>
            <Zap className={`w-4 h-4 ${isFromHLS ? 'text-emerald-400' : 'text-blue-400'}`} />
            <span className="text-sm font-medium text-slate-300">
              {isStopped
                ? 'Conversion Stopped'
                : isFromHLS
                ? conversion.isBulk
                  ? 'Batch HLS Decode'
                  : `Decoding HLS → ${conversion.outputFormat.toUpperCase()}`
                : conversion.isBulk
                  ? 'Batch Conversion'
                  : 'Converting to HLS'}
            </span>
          </div>
          <h1 className={`text-5xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
            isFromHLS
              ? 'from-emerald-400 via-teal-400 to-cyan-400'
              : 'from-blue-400 via-purple-400 to-pink-400'
          }`}>
            {isStopped ? 'Conversion Stopped' : conversion.isBulk ? 'Processing Files' : 'Converting'}
          </h1>
          <p className="text-lg text-slate-400">
            {isStopped
              ? 'The current conversion was stopped before completion.'
              : isFromHLS
              ? conversion.isBulk
                ? `Decoding ${conversion.totalFiles} HLS streams to ${conversion.outputFormat.toUpperCase()}`
                : `Decoding HLS stream to ${conversion.outputFormat.toUpperCase()}`
              : conversion.isBulk
                ? `Converting ${conversion.totalFiles} files to HLS format`
                : 'Please wait while your file is being converted'}
          </p>
        </div>

        {/* Progress Card */}
        <div className="relative rounded-2xl overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br to-transparent ${
            isFromHLS
              ? 'from-emerald-600/10 via-teal-500/5'
              : 'from-blue-600/10 via-purple-500/5'
          }`} />
          <div className="relative bg-slate-900/40 backdrop-blur-2xl border border-slate-700/50 rounded-2xl p-8 space-y-6">
            <ConversionProgress
              isConverting={conversion.isConverting}
              progress={conversion.progress}
              logs={conversion.logs}
              error={conversion.error}
              success={conversion.success}
              stopped={conversion.stopped}
              outputDir={conversion.outputDir}
              isBulk={conversion.isBulk}
              isStopping={isStopping}
              onStop={handleStop}
            />

            {(conversion.success || conversion.error || conversion.stopped) && (
              <div className="pt-4">
                <Button
                  onClick={handleBack}
                  className="w-full h-12 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 hover:border-slate-600 transition-all duration-200 text-slate-200"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}