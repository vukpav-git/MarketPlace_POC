# Feature 013 implementation plan

1. Render the initial catalog from the URL using the existing SQLite read model. Extend it to require each search term and accept a single category or several repeated category parameters.
2. Use the catalog endpoint for live updates. Debounce typing by 180 ms, cancel superseded requests, and fetch immediately for category and sort changes.
3. Preserve shareable URLs. Replace the current history entry while typing and add history entries for explicit filter changes. Keep the image shortcuts and provide a checkbox menu beside the sort selector.
4. Verify typing without submitting, combined selections, immediate sorting, and restoration on refresh and browser navigation. Exercise the layout at 320 px and on desktop.
