---
name: bootstrap-go-project
description: Create a Go module, or bring a young one up to the golang-projects standard - go.mod with the go and toolchain lines, a tidy go.sum, cmd/ and internal/, gofmt and goimports, go vet and golangci-lint, go test with the race detector and coverage, govulncheck, and Lefthook hooks. Use when the user creates a Go project or module, runs go mod init, adds the missing checks to a Go project, writes .golangci.yml, or asks how to lay out cmd/ and internal/.
license: MIT
compatibility: Requires Go 1.24 or later, for go tool, Git, and a C compiler for the race detector. Commitlint in the commit-msg hook needs Node.js.
metadata:
  author: famiglio
  standard: golang-projects
---

# Bootstrap Go Project

Set up a Go module with a pinned toolchain and the checks that every Go developer expects, from the first commit, as the golang-projects standard says. A new repository starts with the `bootstrap-repository` skill, which calls this one.

<!-- famiglio:requirements:start golang-projects -->
<!-- Copied from the golang-projects standard by `pnpm sync:skills`. Do not edit. -->

- **GO-1** (must) Set the `go` line of `go.mod` to the oldest Go version that the code supports, and pin the build with the `toolchain` line (RB-4).
- **GO-2** (must) Commit `go.mod` and `go.sum`, and keep them tidy: `go mod tidy` leaves no diff, and CI runs `go mod verify`.
- **GO-3** (should not) Commit a `vendor/` folder, unless the build must run without the network.
- **GO-4** (should) Put each command in `cmd/<name>/main.go`, and code that other modules must not import in `internal/`. Never make a `util` or `common` package.
- **GO-5** (must) Format every file with gofmt, and group the imports with goimports: `gofmt -l .` prints nothing.
- **GO-6** (must) Lint with `go vet` and golangci-lint, configured in `.golangci.yml` with the linters named, and silence a finding only with `//nolint:<linter> // <reason>` (QC-9).
- **GO-7** (must) Test with `go test -race ./...`, with coverage from `-coverprofile` (TT-8), in `_test.go` files next to the code.
- **GO-8** (must) Run govulncheck in CI, and fix what it reports (DP-8).
- **GO-9** (must) Return errors instead of panicking for expected failures, wrap them with `fmt.Errorf("…: %w", err)` (EH-3), and compare them with `errors.Is` and `errors.As`.
- **GO-10** (must not) Ignore a returned error with `_`, unless a comment says why (EH-4).
- **GO-11** (must) Pass a `context.Context` as the first parameter of every function that does I/O or can be cancelled.

<!-- famiglio:requirements:end -->

## Steps

1. **Ask the user** for the module path, such as `github.com/famiglio/example`, the commands it builds, and the oldest Go version it supports. Check the toolchain with `go version`. In an existing module, read `go.mod`, `go.sum` and `.golangci.yml`.
2. **Create the module, and pin the toolchain** (GO-1):

   ```sh
   go mod init github.com/famiglio/example
   go mod edit -go=1.25.0 -toolchain=go1.27.4
   ```

   The `go` line is the oldest version that the code supports. The `toolchain` line is the version that builds it.

3. **Lay out the code** (GO-4): each command in `cmd/<name>/main.go`, and the code that other modules must not import in `internal/`. Name packages after what they hold, never `util` or `common`.
4. **Add the tools to the module** with `go tool`, so `go.mod` pins their versions:

   ```sh
   go get -tool golang.org/x/vuln/cmd/govulncheck@latest
   go get -tool golang.org/x/tools/cmd/goimports@latest
   go mod tidy
   ```

   A tool can raise the `go` line to the version that it requires: read `go.mod` again, and tell the user when the line moved (GO-1).

   Install golangci-lint as [its documentation](https://golangci-lint.run/welcome/install/) says, with a pinned version, never with `go install`.

5. **Configure golangci-lint** from [assets/.golangci.yml](assets/.golangci.yml), with the linters named (GO-6). Silence a finding only with `//nolint:<linter> // <reason>`.
6. **Write the code as the standard says** while setting it up: return and wrap errors with `%w`, compare them with `errors.Is` and `errors.As` (GO-9), never drop an error with `_` without a comment (GO-10), and pass a `context.Context` first to every function that does I/O (GO-11).
7. **Write the first test** in a `_test.go` file next to the code (GO-7), with the `add-tests` skill.
8. **Add the Git hooks** with the `configure-lefthook` skill (QC-11): gofmt and golangci-lint on the staged files before each commit, and Commitlint on the message (CM-9), with the `spellbook-commitlint-config` skill:

   ```yaml
   pre-commit:
     jobs:
       - name: gofmt
         glob: '*.go'
         run: gofmt -w {staged_files}
         stage_fixed: true
       - name: golangci-lint
         glob: '*.go'
         run: golangci-lint run --new-from-rev=HEAD
   ```

9. **Check** the module, as CI does (GO-2, GO-5 to GO-8):

   ```sh
   go mod tidy && git diff --exit-code go.mod go.sum
   go mod verify
   test -z "$(gofmt -l .)"
   go vet ./...
   golangci-lint run
   CGO_ENABLED=1 go test -race -coverprofile=coverage.out ./...
   go tool govulncheck ./...
   ```

   Every command passes. The race detector needs cgo and a C compiler, such as `gcc`. Add them to CI as separate steps with the `create-github-workflow` skill, with Go installed from `go.mod` by `actions/setup-go` pinned to a commit (CI-9), and list them in the README (RB-1). Never commit `vendor/` unless the build must run without the network (GO-3). Commit each step with the `commit-change` skill.
