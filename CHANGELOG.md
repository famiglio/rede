# @famiglio/rede

## 0.39.0

### Minor Changes

- [#256](https://github.com/famiglio/rede/pull/256) [`ae3fd46`](https://github.com/famiglio/rede/commit/ae3fd463a4e8a93b1bcb6e6c1270bba4dcdee368) Thanks [@dcdavidev](https://github.com/dcdavidev)! - A new standard, Code structure, for JavaScript and TypeScript: one function in each file, with the same name, in folders by topic, without barrels, and with a comment before each step.

## 0.38.0

### Minor Changes

- [#254](https://github.com/famiglio/rede/pull/254) [`aa511f9`](https://github.com/famiglio/rede/commit/aa511f953da84adde5684a5bf5af3f48e39dd661) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The Repository standard has a new rule, `readme-contents`: the README in the main folder must have a table of contents. `create-repository` adds one.

## 0.37.0

### Minor Changes

- [#252](https://github.com/famiglio/rede/pull/252) [`e556ad7`](https://github.com/famiglio/rede/commit/e556ad7e0b9afd0c3d3db62f378f57f75db64706) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `continue-plan` and `claim-issue` read what blocks an issue, leave the ones that cannot start yet, and say why. `continue-plan` takes the steps from the sub-issues of the plan, also in other repositories, and ticks a box only in an older plan that still has them.

- [#251](https://github.com/famiglio/rede/pull/251) [`6d86ef5`](https://github.com/famiglio/rede/commit/6d86ef5163e7833b8da6702a35b1e8f6ce4e7762) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `plan-work` opens the steps of a plan as its sub-issues, in the repository that each one changes, sets what blocks them with the "Blocked by" relation, and adds them to the GitHub Project when there is one.

- [#250](https://github.com/famiglio/rede/pull/250) [`bf03dc0`](https://github.com/famiglio/rede/commit/bf03dc0b117d96980ae25037d97f1eec65a3cc8e) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `planning` standard, about what blocks an issue, and about plans across repositories and their GitHub Project. In `work-on-issue`, the steps of a plan are now its sub-issues: the rule `plan-with-sub-issues` replaces `plan-issue`, and nobody ticks boxes any more. The label `blocked` is new.

- [#243](https://github.com/famiglio/rede/pull/243) [`b4b8847`](https://github.com/famiglio/rede/commit/b4b8847eed3725d8c8adbd4fd85311c85cde1fc1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `title`, `group` and `appliesTo` to each standard in `standards/index.json`, so that a tool can choose the standards that fit a project, and list them. `standards/README.md` now says which kinds of project need each standard. The hash is always over the file with LF line endings.

### Patch Changes

- [#244](https://github.com/famiglio/rede/pull/244) [`f90c4db`](https://github.com/famiglio/rede/commit/f90c4db980837fa1495ef35ea3e896f155aeecef) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Say how to install rede in the Agents Window of Grok Build, and how to update it.

## 0.36.0

### Minor Changes

- [#240](https://github.com/famiglio/rede/pull/240) [`b4dda88`](https://github.com/famiglio/rede/commit/b4dda8878474751d8a98ea43c1b678d66bf47338) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add `standards/index.json`, a list of the standards for other tools. It has the version of rede, and the name, the path and the SHA-256 hash of each standard, so that a tool can tell an old copy from an edited one.

## 0.35.0

### Minor Changes

- [#230](https://github.com/famiglio/rede/pull/230) [`4993c45`](https://github.com/famiglio/rede/commit/4993c454ca97d229c445515eb2493a99ab0e4c0d) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `claim-issue` skill. Give it the number of an issue, such as `[#12](https://github.com/famiglio/rede/issues/12)`: it checks that nobody else has the issue, says in a comment when you expect to finish, and assigns it to you. It does not start the work, which `continue-plan` does.

## 0.34.0

### Minor Changes

- [#220](https://github.com/famiglio/rede/pull/220) [`bdd2336`](https://github.com/famiglio/rede/commit/bdd2336529803f4fc9fe60054a7b6bb21455747b) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the release convention to the Releases standard, for the projects that release with Changesets: the changesets are in `.changeset/`, the release workflow is `.github/workflows/release-packages.yml` and can start by hand, the version pull request comes from `changeset-release/main`, and its merge by a person makes the release.

- [#221](https://github.com/famiglio/rede/pull/221) [`8b3c404`](https://github.com/famiglio/rede/commit/8b3c40441e89b495903ab01c649058a9f734f37b) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Ask for the name of the project at the start of the name of a skill that people install outside a plugin, such as `rites-validate-skills`, with the new `project-prefix` rule of the Skills standard. The verb and its object come after it. The skills of a plugin keep their names without a prefix.

## 0.33.1

### Patch Changes

- [#210](https://github.com/famiglio/rede/pull/210) [`b2d01d1`](https://github.com/famiglio/rede/commit/b2d01d19a92d40b826e91e6dfeb93a3292317024) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add an icon to the plugin for Claude Code: the cat, the moon and the book of the logo.

## 0.33.0

### Minor Changes

- [#204](https://github.com/famiglio/rede/pull/204) [`040edbb`](https://github.com/famiglio/rede/commit/040edbb7deba2c5d02cb6dd9952620a7eb1a73e7) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add two subagents for Claude Code: `rede:reviewer` reviews a pull request or a branch, and `rede:auditor` compares a repository, its documentation or its workflows with the standards. They work in their own context, and only report.

- [#205](https://github.com/famiglio/rede/pull/205) [`0149564`](https://github.com/famiglio/rede/commit/0149564da3764b8044ec23525cc2f7438e2b1820) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add two color themes for Claude Code, Rede Dark and Rede Light, with the violet and the cyan of the logo. Choose one with `/theme`: nothing changes until you do.

## 0.32.0

### Minor Changes

- [#199](https://github.com/famiglio/rede/pull/199) [`cb6826f`](https://github.com/famiglio/rede/commit/cb6826faa0842217556a8c5be17d3d9a1a66a538) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add a hook that refuses `git commit` and `git push` with `--no-verify`, and `git push` with `--force`, in Claude Code. The agent gets the reason, and must ask you. `--force-with-lease` still works. Set `REDE_HOOKS=off` to stop the hooks of rede.

- [#197](https://github.com/famiglio/rede/pull/197) [`c6d2f17`](https://github.com/famiglio/rede/commit/c6d2f17ae653c2d29063aa83c34980a5b34e8729) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add a hook that runs when a session starts in Claude Code. If the project has `docs/standards/`, it tells the agent to read the right standard before it edits a file. It needs Node.js. Set `REDE_HOOKS=off` to stop it.

## 0.31.0

### Minor Changes

- [#189](https://github.com/famiglio/rede/pull/189) [`0ea9266`](https://github.com/famiglio/rede/commit/0ea926602235a68e9572abc110c42d2f28e4675c) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Publish the plugin on npm, as `@famiglio/rede`. Pi can install it from there, without the development dependencies.

## 0.30.0

### Minor Changes

- [#186](https://github.com/famiglio/rede/pull/186) [`f683ecf`](https://github.com/famiglio/rede/commit/f683ecf4ec77d20c94a77ff8af2e4f2b898081f1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add an OpenCode plugin, and say how to install rede in Codex, GitHub Copilot CLI, Grok Build, Auggie, Pi and OpenCode.

### Patch Changes

- [#186](https://github.com/famiglio/rede/pull/186) [`f683ecf`](https://github.com/famiglio/rede/commit/f683ecf4ec77d20c94a77ff8af2e4f2b898081f1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Let Codex install the plugin: it refused the version of the Agent Plugins schema that the manifest declared.

## 0.29.0

### Minor Changes

- [#173](https://github.com/famiglio/rede/pull/173) [`8274248`](https://github.com/famiglio/rede/commit/827424801318948e94db4e0e187915579864a442) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Fix contradictions and outdated examples across the standards, and split `accessibility/ordered-headings` into `single-main-heading`, `ordered-headings` and `main-landmark`.

## 0.28.0

### Minor Changes

- [#169](https://github.com/famiglio/rede/pull/169) [`a60c929`](https://github.com/famiglio/rede/commit/a60c929692b6de9aecebf4a47b3a2c54ced3883e) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-input-validation` skill, which applies the `input-validation` standard to requests, forms, query parameters, webhooks, file uploads, configuration files and command-line flags.

## 0.27.1

### Patch Changes

- [#166](https://github.com/famiglio/rede/pull/166) [`49d6995`](https://github.com/famiglio/rede/commit/49d69959f149556834cc6164e4666b5af38c6b5f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Merge the build and prune `RUN` instructions in the `write-dockerfile` Node.js template so Hadolint no longer reports `DL3059`.

## 0.27.0

### Minor Changes

- [#164](https://github.com/famiglio/rede/pull/164) [`6641bee`](https://github.com/famiglio/rede/commit/6641bee2799b0323c083ef1a7d2194cc9df77a29) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `configure-logging`, `fix-error-handling`, `write-code-comments`, `fix-accessibility`, `configure-runtime-settings` and `write-dockerfile` skills. Each one applies its standard to a project that exists: the logs of a service, its errors, the comments of the code, the barriers in a web interface, the settings from the environment, and the container image.

## 0.26.0

### Minor Changes

- [#160](https://github.com/famiglio/rede/pull/160) [`b65e80b`](https://github.com/famiglio/rede/commit/b65e80bafac046a3769f3f6a634dd599e20a976c) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add an Agent Plugins manifest (`plugin.json`) at the root of the repository, keep its version synced with `package.json`, and update `install-standards` to read it as a fallback.

## 0.25.1

### Patch Changes

- [#153](https://github.com/famiglio/rede/pull/153) [`7e921ac`](https://github.com/famiglio/rede/commit/7e921ac07cac6f707fcbed2b93a46551b8683b38) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Omit `--push` from `gh repo create` in the `create-repository` skill when the repository has no commits yet.

## 0.25.0

### Minor Changes

- [#150](https://github.com/famiglio/rede/pull/150) [`0e58e76`](https://github.com/famiglio/rede/commit/0e58e76453d9e9204c93bea58251010446f8a46f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Replace the `version` action with `sync` in the `packagejson` standard, add `sync` to `packagejson/check-by-default`, and allow singular group names in `packagejson/group-scripts`.

## 0.24.0

### Minor Changes

- [#148](https://github.com/famiglio/rede/pull/148) [`281c4d8`](https://github.com/famiglio/rede/commit/281c4d8538c1ddbcd73c710e045883f7fd4b049f) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `note` and `bump` actions to the `packagejson` standard, and exempt actions that always write or change files from `packagejson/marked-changes`.

## 0.23.0

### Minor Changes

- [#132](https://github.com/famiglio/rede/pull/132) [`53baccd`](https://github.com/famiglio/rede/commit/53baccd5f0e72314732f487dd2fdc9a5e09885d4) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `create-monorepo`, `create-python-project`, `create-go-project` and `create-rust-project` skills. Each one turns a new repository into a project of its kind, with pinned versions, strict checks, one command for the lint and the format, and a first test.

### Patch Changes

- [#131](https://github.com/famiglio/rede/pull/131) [`308e365`](https://github.com/famiglio/rede/commit/308e36562ca9f6eec6f0b641023494cb202def7e) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Fix the `gh repo create` command in the `create-repository` skill, which had broken spaces around the owner and the name.

## 0.22.0

### Minor Changes

- [#125](https://github.com/famiglio/rede/pull/125) [`c2ac581`](https://github.com/famiglio/rede/commit/c2ac58164868e69a777ce08ce6b044d713328db1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `create-node-project` skill, which turns a new repository into a Node.js and TypeScript project with pinned versions, strict TypeScript, ESLint, Prettier, Vitest, the scripts and one command for all the checks.

## 0.21.0

### Minor Changes

- [#122](https://github.com/famiglio/rede/pull/122) [`cf16ffe`](https://github.com/famiglio/rede/commit/cf16ffe7d592cdc819165253e447a0e97bac5753) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `create-repository` skill, which gives a new repository the basic files of the standards, such as the README, the license, `AGENTS.md`, `.gitignore` and the pinned versions, without overwriting the files that are there.

## 0.20.0

### Minor Changes

- [#118](https://github.com/famiglio/rede/pull/118) [`f1ff701`](https://github.com/famiglio/rede/commit/f1ff70141b7bbe6dbf495e9dc241d76d733bfc57) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `publish-package` skill, which prepares the publishing to npm or PyPI from GitHub Actions, without a token, and leaves the approval to a person.

## 0.19.0

### Minor Changes

- [#116](https://github.com/famiglio/rede/pull/116) [`9ecebf8`](https://github.com/famiglio/rede/commit/9ecebf831b1b3e2d1a402ea9fc9a2ad1dcb07f88) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `encrypt-env-file` skill, which encrypts the `.env` files that a team shares, and keeps the private keys out of Git.

- [#117](https://github.com/famiglio/rede/pull/117) [`011578e`](https://github.com/famiglio/rede/commit/011578e641cfbea9366596783b9205f365fc9737) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `prepare-release` skill, which chooses the version from what changes for the users, and writes the changelog in a pull request.

- [#114](https://github.com/famiglio/rede/pull/114) [`b819101`](https://github.com/famiglio/rede/commit/b819101bb568e8a446f343e2becac046771fda17) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `replace-leaked-secret` skill, which guides the answer to a leaked secret: first a new one, then the cleanup.

## 0.18.0

### Minor Changes

- [#107](https://github.com/famiglio/rede/pull/107) [`ca5b82e`](https://github.com/famiglio/rede/commit/ca5b82e1ad0785ecabc8efaa98778ebd46f55b13) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `configure-coderabbit` skill, which sets up the AI reviews, so that they follow the standards of the project.

- [#108](https://github.com/famiglio/rede/pull/108) [`52b2bd2`](https://github.com/famiglio/rede/commit/52b2bd27ef783aedaf6192371b479d275da751db) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-github-workflow` skill, which writes a workflow that runs the checks or another task, with safe permissions and pinned actions.

## 0.17.0

### Minor Changes

- [#103](https://github.com/famiglio/rede/pull/103) [`4f88829`](https://github.com/famiglio/rede/commit/4f888290b045e451f3db65ab9c00246b852f9cfe) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `configure-branch-ruleset` skill, which protects the main branch with a ruleset that is kept in a file, and applies it only after a yes.

- [#104](https://github.com/famiglio/rede/pull/104) [`f62c656`](https://github.com/famiglio/rede/commit/f62c65683bde759b4668f9b7bfec27c7592ab130) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `configure-lefthook` skill, which sets up the Git hooks that check the staged files and the commit message.

- [#106](https://github.com/famiglio/rede/pull/106) [`5471d4b`](https://github.com/famiglio/rede/commit/5471d4b0853e6defe447de264bc6013bcd1d6caa) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `configure-renovate` skill, which sets up the pull requests that update the dependencies, with a delay and groups.

## 0.16.0

### Minor Changes

- [#92](https://github.com/famiglio/rede/pull/92) [`a98c39c`](https://github.com/famiglio/rede/commit/a98c39c6951898b43b73662fa279e8b04169fb28) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `audit-documentation` skill, which compares what the documentation says with the code, the scripts and the settings, and lists what is wrong or missing.

- [#89](https://github.com/famiglio/rede/pull/89) [`230f3a4`](https://github.com/famiglio/rede/commit/230f3a43978a010d0f7cabb8dede5c46237738ac) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `audit-github-actions` skill, which compares the workflows of a project with the `workflows` standard, and lists what is dangerous or wrong.

- [#90](https://github.com/famiglio/rede/pull/90) [`9bd743f`](https://github.com/famiglio/rede/commit/9bd743fe1b90dbc7f4d61fd8766add58129c04a7) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `audit-repository` skill, which compares the basic files and the settings of a repository with the standards, and lists what is missing or wrong.

## 0.15.0

### Minor Changes

- [#84](https://github.com/famiglio/rede/pull/84) [`2e00b17`](https://github.com/famiglio/rede/commit/2e00b17f00b7d06f966af2fe798b28191d1853fc) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-adr` skill, which records a decision that is hard to undo, with its reasons and what else was considered, and replaces an old record without rewriting it.

## 0.14.0

### Minor Changes

- [#43](https://github.com/famiglio/rede/pull/43) [`b0d0852`](https://github.com/famiglio/rede/commit/b0d0852fa386769ad3435e42efb76f7dfc54a345) Thanks [@dcdavidev](https://github.com/dcdavidev)! - The plugin works in Antigravity too. The README says how to load it.

- [#63](https://github.com/famiglio/rede/pull/63) [`ae7653e`](https://github.com/famiglio/rede/commit/ae7653e14e203952ce3a888a004693df8a94e0f0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `continue-plan` skill, which chooses the next free step of an open plan, claims it, finishes it, and says when the work stops.

- [#58](https://github.com/famiglio/rede/pull/58) [`a3ec201`](https://github.com/famiglio/rede/commit/a3ec201a746b31df6c624f851fc6bfb91dbcfcc4) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `fix-failing-checks` skill, which runs the checks of a project and fixes each failure at its cause, as the `quality-checks` standard says.

- [#65](https://github.com/famiglio/rede/pull/65) [`dd3b28a`](https://github.com/famiglio/rede/commit/dd3b28acde8e77ea8c32fd84869dd4d9c4cdcde0) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Install the plugin in Claude Code from the `famiglio` marketplace, with `claude plugin install rede --marketplace famiglio/rede`.

- [#48](https://github.com/famiglio/rede/pull/48) [`73b9e87`](https://github.com/famiglio/rede/commit/73b9e87eeec5160a112e232b052be55b7396c2e3) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `plan-work` skill, which splits work into GitHub issues as the `work-on-issue` standard says.

- [#50](https://github.com/famiglio/rede/pull/50) [`be8b60b`](https://github.com/famiglio/rede/commit/be8b60bca06e6e84d3095867209cdd6955b86a18) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `review-pull-request` skill, which looks for wrong results, security problems and missing tests, and labels its findings as the `pull-requests` standard says.

- [#67](https://github.com/famiglio/rede/pull/67) [`ae2676b`](https://github.com/famiglio/rede/commit/ae2676bc4c1961fe70d64d2317d7e7689eb240e1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `install-standards` writes the version of rede next to each standard that it lists in `AGENTS.md`, and gives the versions when you ask which standards a project has.

- [#60](https://github.com/famiglio/rede/pull/60) [`a8e03b0`](https://github.com/famiglio/rede/commit/a8e03b0c620017b399163d1c28cdb600ebe6e640) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `update-dependencies` skill, which adds, updates or removes packages as the `dependencies` standard says, and leaves major updates to a person.

- [#46](https://github.com/famiglio/rede/pull/46) [`81cf50a`](https://github.com/famiglio/rede/commit/81cf50ae23931f546b9ce91824f99bd42f94790c) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-pull-request` skill, which opens a draft pull request as the `pull-requests` standard says.

- [#62](https://github.com/famiglio/rede/pull/62) [`adcab74`](https://github.com/famiglio/rede/commit/adcab74878bf0f62ed69fbb53dd6c478a6a457f1) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-skill` skill, which writes or changes a skill as the `skills` standard says, and tests it with a real agent.

- [#61](https://github.com/famiglio/rede/pull/61) [`281d3f8`](https://github.com/famiglio/rede/commit/281d3f8b1097951971c2da61488e1df240fe7141) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-standard` skill, which writes or changes a standard in the format of rede.

- [#57](https://github.com/famiglio/rede/pull/57) [`5fdcfb6`](https://github.com/famiglio/rede/commit/5fdcfb614529f3f5c08fe9c7a88ec752cc30ecde) Thanks [@dcdavidev](https://github.com/dcdavidev)! - Add the `write-tests` skill, which writes tests as the `testing` standard says, and proves that they can fail.

### Patch Changes

- [#69](https://github.com/famiglio/rede/pull/69) [`acb79c3`](https://github.com/famiglio/rede/commit/acb79c36324ab6100c7eb7cc659a86416b1c31c2) Thanks [@dcdavidev](https://github.com/dcdavidev)! - `install-standards` updates a standard that nobody edited without a question, also when the new version rewrites some lines.
