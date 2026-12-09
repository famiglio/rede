---
name: bootstrap-rust-project
description: Create a Rust project with Cargo, or bring a young one up to the rust-projects standard - rust-toolchain.toml with rustfmt and Clippy, rust-version, a committed Cargo.lock, lints in the [lints] table, Clippy with warnings as errors, cargo test --locked, cargo-deny for advisories, licenses and sources, Result instead of unwrap in libraries, and Lefthook hooks. Use when the user creates a Rust crate or workspace, runs cargo new or cargo init, adds the missing checks to a Rust project, writes rust-toolchain.toml or deny.toml, or configures Clippy lints.
license: MIT
compatibility: Requires rustup and Git. Commitlint in the commit-msg hook needs Node.js.
metadata:
  author: famiglio
  standard: rust-projects
---

# Bootstrap Rust Project

Set up a Rust project with a pinned toolchain and strict checks from the first commit, as the rust-projects standard says. A new repository starts with the `bootstrap-repository` skill, which calls this one.

<!-- famiglio:requirements:start rust-projects -->
<!-- Copied from the rust-projects standard by `pnpm sync:skills`. Do not edit. -->

- **RS-1** (must) Pin the toolchain in `rust-toolchain.toml`, with the `rustfmt` and `clippy` components, and set `rust-version` in `Cargo.toml` to the oldest version that the code supports (RB-4).
- **RS-2** (must) Commit `Cargo.lock`, also for a library, and build in CI with `--locked` (DP-2).
- **RS-3** (should) Use a Cargo workspace for several crates, with the shared versions in `[workspace.dependencies]` and the lints in `[workspace.lints]`.
- **RS-4** (must) Format with rustfmt: `cargo fmt --check` passes.
- **RS-5** (must) Lint with `cargo clippy --all-targets --all-features -- -D warnings`, configure the lints in the `[lints]` table of `Cargo.toml`, and allow a lint only with `#[expect(clippy::<lint>, reason = "…")]` (QC-9).
- **RS-6** (must) Test with `cargo test --locked`: unit tests in a `#[cfg(test)]` module of the file they test, and integration tests in `tests/`.
- **RS-7** (must) Check the dependencies with `cargo deny check` in CI: advisories, licenses and sources (DP-8).
- **RS-8** (must not) Call `unwrap()` or `expect()` on a fallible value in library code. Return a `Result`, and propagate it with `?`.
- **RS-9** (must) Keep the source of an error: `thiserror` for the errors of a library, and `anyhow` with `.context()` in an application (EH-3).
- **RS-10** (must) Write `unsafe` only with a `// SAFETY:` comment that says why the code is sound, and set `#![forbid(unsafe_code)]` in crates that need none.

<!-- famiglio:requirements:end -->

## Steps

1. **Ask the user** for the name, the kind of crate, a library or a binary, the oldest Rust version it supports, and whether it has several crates. Check the tools with `rustup --version` and `cargo --version`. In an existing project, read `Cargo.toml`, `Cargo.lock`, `rust-toolchain.toml` and `deny.toml`.
2. **Create the crate:**

   For a library:

   ```sh
   cargo new --lib example
   cd example
   ```

   For a binary:

   ```sh
   cargo new --bin example
   cd example
   ```

   For several crates, write a Cargo workspace, with the shared versions in `[workspace.dependencies]` and the lints in `[workspace.lints]` (RS-3).

3. **Pin the toolchain** in `rust-toolchain.toml`, and set `rust-version` in `Cargo.toml` (RS-1):

   ```toml
   [toolchain]
   channel = '1.92.0'
   components = ['rustfmt', 'clippy']
   ```

4. **Configure the lints** in the `[lints]` table of `Cargo.toml` (RS-5, RS-10), as in the example of the standard: `unsafe_code = 'forbid'`, Clippy `pedantic` as warnings, and `unwrap_used = 'deny'`. Tests may unwrap (RS-8), so allow it there in `clippy.toml`:

   ```toml
   allow-unwrap-in-tests = true
   allow-expect-in-tests = true
   ```

   Allow a lint only with `#[expect(clippy::<lint>, reason = "…")]`.

5. **Write the code as the standard says** while setting it up: return a `Result` and propagate it with `?` in a library (RS-8), keep the source of an error with `thiserror` in a library and `anyhow` with `.context()` in an application (RS-9), and explain each `unsafe` block in a `// SAFETY:` comment (RS-10).
6. **Write the first tests** with the `add-tests` skill: unit tests in a `#[cfg(test)]` module of the file they test, and integration tests in `tests/` (RS-6).
7. **Check the dependencies with cargo-deny** (RS-7):

   ```sh
   cargo install --locked cargo-deny
   cargo deny init
   ```

   In `deny.toml`, list the licenses that the project accepts, and keep the sources to crates.io.

8. **Commit `Cargo.lock`,** for a library too, and ignore `target/` (RS-2, RB-6).
9. **Add the Git hooks** with the `configure-lefthook` skill (QC-11): rustfmt on the staged files before each commit, never Clippy on the whole crate (QC-12), and Commitlint on the message (CM-9), with the `spellbook-commitlint-config` skill:

   ```yaml
   pre-commit:
     jobs:
       - name: rustfmt
         glob: '*.rs'
         run: |
           set -eu
           for file in {staged_files}; do
             dir=$(dirname "$file")
             manifest=""
             while :; do
               if [ -f "$dir/Cargo.toml" ]; then
                 manifest="$dir/Cargo.toml"
                 break
               fi
               [ "$dir" = "." ] || [ "$dir" = "/" ] && break
               dir=$(dirname "$dir")
             done
             test -n "$manifest"
             edition=$(sed -n 's/^edition *= *["'\'']\([^"'\'']*\)["'\''].*/\1/p' "$manifest" | head -n1)
             if [ -z "$edition" ] && grep -q '^edition\.workspace *= *true' "$manifest" && [ -f Cargo.toml ]; then
               edition=$(sed -n 's/^edition *= *["'\'']\([^"'\'']*\)["'\''].*/\1/p' Cargo.toml | head -n1)
             fi
             test -n "$edition"
             rustfmt --edition "$edition" "$file"
           done
         stage_fixed: true
   ```

10. **Check** the project, as CI does (RS-2, RS-4 to RS-7):

    ```sh
    cargo fmt --check
    cargo clippy --locked --all-targets --all-features -- -D warnings
    cargo test --locked
    cargo deny check
    ```

    Every command passes. Add them to CI as separate steps with the `create-github-workflow` skill, and list them in the README (RB-1). Commit each step with the `commit-change` skill.
