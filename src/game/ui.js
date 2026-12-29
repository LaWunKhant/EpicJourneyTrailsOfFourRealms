// Small shared state for screens (not game rules).
import { reactive } from 'vue'

/** Intro screens: 'loading' | 'title' | 'story' | 'realms' | 'howto' | 'heroes' */
export const ui = reactive({ view: 'loading', loadedOnce: false })
