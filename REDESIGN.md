# Family recipe book — redesign

Static, buildless HTML/CSS/JS; no new dependencies. Serve the repository root with a static HTTP server (e.g. `python3 -m http.server 8000`) and open its URL.

## What's new
- Responsive editorial recipe collection with the original 15 recipes, English translations, and illustrations.
- Search in both languages, categories, author and approximate duration filters, locally saved favorites.
- Quantity calculator: multiply the original batch or select a numerical ingredient amount. Mass/volume references in kg/L accept grams/millilitres. Ranges, decimal/fractional amounts and alternative quantities are parsed; amounts without numbers remain unchanged. Steps, note, cook times, and tin sizes remain as written. Because the source recipes do not specify serving counts consistently, no serving count is invented.
- Ingredient checklist, step-by-step cooking, timers with pause/resume and manual duration, shopping list grouped by recipe, local persistence, copy.
- Retains original recipe editor, photo upload, family notes, localStorage migration keys.

## Verification
- Original starter recipe objects identical (15), translation file and photos untouched.
- Browser preview: desktop and 390/320 CSS pixel frames. Searched for cottage cheese, scaled 180 g to 250 g, checked ingredients, added shopping list, saved favorite, reloaded, switched RU/EN, filtered by time, used cooking mode and granola timer. No horizontal overflow observed in 390/320 frames.
- Browser-local data is not synchronized across devices. The timer only runs while the page is open and may not alert reliably when the device/browser sleeps.
- Original illustrative photos remain labelled as illustrations until actual photos are uploaded.
- GitHub Pages main deployment workflow is unchanged. Review this branch before merging.
