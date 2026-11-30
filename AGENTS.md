<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `npm exec --no -- intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `npm exec --no -- intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

# Helpdesk Internal

Helpdesk internal untuk tiga jenis permintaan karyawan. Bug / Issue melaporkan masalah aplikasi, Sarana & Prasarana menangani fasilitas serta aset, dan Purchase menangani pengajuan pembelian. Konfigurasi Ticket Type mengatur field, status, transisi, tim default, dan approval dalam satu core tiket.

## Stack dan struktur

- Backend memakai Laravel 13, PHP 8.5 di workspace ini, Eloquent, dan autentikasi Fortify. Route bernama berada di `routes/web.php` dan `routes/settings.php`. Command terdaftar melalui `routes/console.php` dan mekanisme Artisan.
- Frontend memakai Inertia 3, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui, dan `lucide-react`. Halaman utama menggunakan `resources/js/layouts/app-layout.tsx` dan sidebar starter kit. Komponen dasar berada di `resources/js/components/ui`.
- Gunakan kembali layout, komponen UI, alur autentikasi, dan pengaturan starter kit. Gunakan Wayfinder melalui `@/routes` dan `@/actions` untuk route dan aksi controller di React.

## Perintah lokal

| Perintah | Kegunaan |
| --- | --- |
| `composer run setup` | Menyiapkan lingkungan lokal baru, menjalankan migrasi, memasang dependensi yang tercantum di proyek, dan membangun aset frontend. |
| `composer run dev` | Menjalankan proses pengembangan proyek. |
| `npm run dev` dan `npm run build` | Menjalankan Vite untuk pengembangan atau menghasilkan build frontend. |
| `php artisan route:list --no-interaction` | Memeriksa route yang terdaftar, termasuk route Fortify. |
| `php artisan test --compact --parallel` | Menjalankan tes Laravel dan Pest secara parallel. Tambahkan path atau `--filter` untuk target tertentu. |
| `npm run check` dan `npm run types:check` | Memeriksa frontend dan tipe TypeScript. |
| `composer run types:check` | Memeriksa tipe PHP dengan PHPStan dan Larastan. |
| `vendor/bin/pint --dirty --format agent` | Memformat perubahan PHP sesuai aturan proyek. |

## Konvensi pengembangan

- Letakkan halaman Inertia di `resources/js/pages` dan pakai komponen React yang dapat dipakai ulang. Ikuti penamaan file komponen yang sudah ada, misalnya `app-sidebar.tsx`.
- Bentuk validasi server melalui Form Request dan otorisasi aksi melalui Laravel Policies. Gunakan Eloquent relationships dan eager loading pada daftar dan detail.
- Ambil status dan perpindahan tiket dari konfigurasi Ticket Type. Pertimbangkan enum untuk nilai tetap seperti prioritas dan status aset.
- Pertahankan data utama sebagai props Inertia. TanStack Table menerima hasil filter, urutan, dan paginasi server. TanStack Query dipakai untuk lookup combobox, scan QR, dan polling notifikasi.
- Uji jalur kritis dengan Pest, termasuk transisi status, approval, otorisasi, dan perubahan status aset. Ikuti aturan persetujuan dependensi di [Keputusan](docs/decisions.md).
- Selalu jalankan tes secara parallel dengan `php artisan test --compact --parallel` atau `vendor/bin/pest --parallel`. Pest 5 sudah menyertakan `brianium/paratest`, dan setiap proses memakai database SQLite `:memory:` sendiri. Gunakan `--processes=N` bila jumlah proses default tidak sesuai. Jangan menambahkan `--no-interaction` pada `artisan test`; Collision meneruskannya ke Pest dan perintah gagal.

## Dokumen produk

- [PRD dan gambaran produk](docs/01-overview.md)
- [Requirements dan kriteria penerimaan](docs/02-requirements.md)
- [Alur kerja dan diagram status](docs/03-workflows.md)
- [Rancangan database dan ERD](docs/04-database.md)
- [Peran dan izin](docs/05-roles-permissions.md)
- [Arsitektur dan pilihan library](docs/06-architecture.md)
- [Halaman dan perilaku UI](docs/07-ui-pages.md)
- [Roadmap dan review tiap fase](docs/08-roadmap.md)
- [ERD dan katalog tabel](docs/09-erd.md)
- [Keputusan desain](docs/decisions.md)

Gunakan `docs/` sebagai sumber kebenaran. Perbarui dokumen terdampak, `docs/08-roadmap.md`, dan catatan keputusan saat desain berubah. Catat asumsi dan hasil verifikasi, lalu berhenti untuk review pengguna pada akhir setiap fase.

## Pertanyaan terbuka

- Bagaimana akun karyawan dan relasi tim disediakan sebelum implementasi? Lihat [Peran dan izin](docs/05-roles-permissions.md#pertanyaan-terbuka) dan [Roadmap](docs/08-roadmap.md#pertanyaan-terbuka).

<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.5. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `composer show --direct` to list direct dependencies with versions, or `composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain—don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Use `search-docs` before changes that depend on Laravel ecosystem APIs, behavior, configuration, or version-specific syntax. Skip it for copy-only edits and other changes where package documentation is irrelevant. Reuse sufficient results already in context instead of searching again.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.
- Activate the `deploying-to-cloud` skill whenever deploying to Laravel Cloud, configuring Cloud environments or resources, using the Cloud CLI, or troubleshooting Cloud deployments.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-react-development` when working with Inertia client-side patterns.

# Inertia v3

- Use all Inertia features from v1, v2, and v3. Check the documentation before making changes to ensure the correct approach.
- New v3 features: standalone HTTP requests (`useHttp` hook), optimistic updates with automatic rollback, layout props (`useLayoutProps` hook), instant visits, simplified SSR via `@inertiajs/vite` plugin, custom exception handling for error pages.
- Carried over from v2: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.
- Axios has been removed. Use the built-in XHR client with interceptors, or install Axios separately if needed.
- `Inertia::lazy()` / `LazyProp` has been removed. Use `Inertia::optional()` instead.
- Prop types (`Inertia::optional()`, `Inertia::defer()`, `Inertia::merge()`) work inside nested arrays with dot-notation paths.
- SSR works automatically in Vite dev mode with `@inertiajs/vite` - no separate Node.js server needed during development.
- Event renames: `invalid` is now `httpException`, `exception` is now `networkError`.
- `router.cancel()` replaced by `router.cancelAll()`.
- The `future` configuration namespace has been removed - all v2 future options are now always enabled.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== wayfinder/core rules ===

# Laravel Wayfinder

Use Wayfinder to generate TypeScript functions for Laravel routes. Import from `@/actions/` (controllers) or `@/routes/` (named routes).

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `php artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `php artisan test --compact`.
- Rerun a test after each change to it.
- Run `vendor/bin/pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

=== inertia-react/core rules ===

# Inertia + React

- IMPORTANT: Activate `inertia-react-development` when working with Inertia React client-side patterns.

</laravel-boost-guidelines>
