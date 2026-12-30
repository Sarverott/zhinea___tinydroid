`sqlite3.c` is the unmodified SQLite 3.55.0 amalgamation (public domain, https://sqlite.org). It is not in this repository:
`get.cmake` fetches it from there when `core` is built for the first time, and compares its checksum.
`include/` holds the few declarations it needs from a C library when it is built for WebAssembly;
their implementations are in `src/natives/sqlite.rs`.
