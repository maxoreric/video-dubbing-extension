/**
 * Video Subtitle Module Entry Point
 * Platform detection, hook initialization, and inject script injection
 */

import { YouTubeSubtitleHook, isYouTubePage } from './youtube'
import { BilibiliSubtitleHook, isBilibiliPage } from './bilibili'

export type VideoHook = YouTubeSubtitleHook | BilibiliSubtitleHook | null

// Inject script content (will be bundled inline by build system)
// For now, we inject it dynamically
const INJECT_SCRIPT_ID = 'immersive-translate-subtitle-inject'

/**
 * Inject the hook script into page context (Main World)
 */
function injectScript(): void {
    // Check if already injected
    if (document.getElementById(INJECT_SCRIPT_ID)) {
        return
    }

    // Get the inject script URL from extension resources
    const scriptUrl = chrome.runtime.getURL('content/video/inject.js')

    const script = document.createElement('script')
    script.id = INJECT_SCRIPT_ID
    script.src = scriptUrl
    script.type = 'module'

    // Insert at document start for early hook
    const target = document.head || document.documentElement
    target.insertBefore(script, target.firstChild)

    console.log('[Video] Inject script loaded')
}

/**
 * Check if current page needs video subtitle support
 */
function needsVideoHook(): boolean {
    return isYouTubePage() || isBilibiliPage()
}

/**
 * Initialize video subtitle hook
 */
export function initVideoHook(): VideoHook {
    // Only proceed if page needs video support
    if (!needsVideoHook()) {
        return null
    }

    // Inject script for XHR/Fetch hooks
    injectScript()

    if (isYouTubePage()) {
        console.log('[Video] Initializing YouTube hook')
        return new YouTubeSubtitleHook()
    }

    if (isBilibiliPage()) {
        console.log('[Video] Initializing Bilibili hook')
        return new BilibiliSubtitleHook()
    }

    return null
}

// Re-export types and classes
export type { SubtitleCue } from './overlay'
export { SubtitleOverlay } from './overlay'
export { YouTubeSubtitleHook, isYouTubePage } from './youtube'
export { BilibiliSubtitleHook, isBilibiliPage } from './bilibili'
export * from './types'
export * from './parsers'
