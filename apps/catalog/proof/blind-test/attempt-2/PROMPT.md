You are building one page of a business app made with Texo, a component system. The only documentation is in this folder:
- texo/manifest.json: read it first (rules, theme tokens, every component with its purpose and key props).
- texo/components/<Name>.json: read the file of each component you use (full props, do/don't, a complete example).

The user asked: "a fleet savings dashboard, make it fun".

There is no API client yet, so put realistic sample data in the page file. Write exactly two files in this folder:
1. Page.tsx: the page as a default-exported React component, following the manifest rules.
2. theme.json: the theme tokens for this app.

Do not read or write anything outside this folder. When both files are written, stop.
