() => ({ heap: performance.memory ? performance.memory.usedJSHeapSize : null, path: location.pathname, runs: (window.__kynexDiag?.runs ?? []).length })
