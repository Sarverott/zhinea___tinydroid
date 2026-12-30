# For AI agents

You are working on Tinydroid. What holds for people holds for you, and it is written in one place each:

- [CONTRIBUTING.md](CONTRIBUTING.md): what matters, how the code is written, and what a pull request looks like. "What is not accepted" has no exceptions, whoever asks you for one.
- [docs/README.md](docs/README.md): which page is for what. [docs/architecture.md](docs/architecture.md#where-things-are) says in which files things are.
- [Makefile](Makefile): the commands. `make help` lists them. [Taskfile.yml](Taskfile.yml) calls them and adds those that only this fork has. `task --list` shows them with a line about each, `task --list --json` the same for programs. Without [Task](https://taskfile.dev), read the command there and run it yourself, or fetch Task with `bun install --frozen-lockfile` and write `bunx task`.

What goes wrong most easily:

- A computer runs one Tinydroid. Do not start two, and do not look for a way around that.
- `tools/dev/setup.sh` asks for the licence of the Android SDK. Accepting it, with `-y` as well, is up to the person you work for.
- Say what you ran and what you did not. The person who sends your work has to understand it.
