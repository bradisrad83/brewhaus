# Brewhaus Project Notes

## Stack
- Vue 3
- TypeScript
- Vite
- Vue Router
- Native fetch API
- Composition API
- No axios
- No unnecessary dependencies

## Project Goals
Build a brewery browser using the Open Brewery DB API with:
- brewery listing page
- search
- pagination or lazy loading
- brewery detail page

## Architecture Rules
- Keep files small and focused
- Do not rewrite working files unless requested
- Prefer updating only the relevant section
- Use TypeScript types for API data
- Keep business logic out of templates
- Reuse components where appropriate
- Prefer simple readable code over clever abstractions
- Do not introduce external libraries unless clearly justified

## Existing Structure
- `src/pages` for route-level pages
- `src/components` for reusable UI
- `src/services` for API/service logic
- `src/types` for TypeScript interfaces
- `src/router` for router setup
- `src/composables` for reusable Composition API logic when needed

## Current Conventions
- Use `script setup lang="ts"`
- Use native `fetch` through the service layer
- Route param for details page comes from `useRoute()`
- Keep styling scoped unless there is a clear reason not to

## Preferred AI Behavior
- Make minimal targeted changes
- Explain why a change is needed
- Return only the code that changed unless asked otherwise
- Preserve the existing project structure
- Do not add state libraries or UI libraries unless requested