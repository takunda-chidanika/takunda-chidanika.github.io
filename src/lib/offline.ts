// True when the offline copy of the site answered this page load with the saved
// "You're offline" page. Read once, when the script starts and before Vue takes
// over the page, because that is the only moment the served page is still intact.
export const servedOffline = typeof document !== 'undefined' && !!document.querySelector('[data-offline]')
