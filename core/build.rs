//! Compiles SQLite, the only C code in here, and makes a list of the languages in `lang/`.
fn main() {
    println!("cargo:rerun-if-changed=sqlite");
    println!("cargo:rerun-if-changed=../lang");
    // src/lang.rs takes this list in: every file there is a language, so that nothing else has to change for a new one. It gets a line in English and one below it, which take no parser and
    // no memory while the program runs
    let mut l: Vec<_> = std::fs::read_dir("../lang").unwrap().map(|e| e.unwrap().path()).filter(|p| p.extension().is_some_and(|x| x == "json")).collect();
    l.sort();
    let l: String = l.iter().map(|p| format!("({:?}, {:?}), ", p.file_stem().unwrap(), lines(p))).collect();
    std::fs::write(std::path::Path::new(&std::env::var_os("OUT_DIR").unwrap()).join("lang.rs"), format!("const FILES: &[(&str, &str)] = &[{l}];\n")).unwrap();
    // SQLite comes from its authors, not out of this repository, and CMake compares the checksum: also of a file that is there already
    let s = std::process::Command::new("cmake").args(["-P", "sqlite/get.cmake"]).status().expect("core/sqlite/get.cmake needs cmake");
    assert!(s.success(), "SQLite is not there, see above");
    let mut b = cc::Build::new();
    b.file("sqlite/sqlite3.c").warnings(false);
    for (k, v) in [
        ("SQLITE_OS_OTHER", "1"), ("SQLITE_THREADSAFE", "0"), ("SQLITE_TEMP_STORE", "3"), ("SQLITE_OMIT_LOAD_EXTENSION", "1"), ("SQLITE_DEFAULT_MEMSTATUS", "0"),
        ("SQLITE_MAX_MMAP_SIZE", "0"), ("SQLITE_DEFAULT_CACHE_SIZE", "-256"), ("SQLITE_DEFAULT_LOOKASIDE", "128,40"), ("SQLITE_ENABLE_FTS3", "1"), ("SQLITE_ENABLE_FTS3_BACKWARDS", "1"), ("SQLITE_ENABLE_FTS4", "1"),
        ("SQLITE_LIKE_DOESNT_MATCH_BLOBS", "1"), ("SQLITE_OMIT_DEPRECATED", "1"), ("SQLITE_OMIT_TRACE", "1"), ("SQLITE_DEFAULT_FOREIGN_KEYS", "0"),
        ("SQLITE_OMIT_SHARED_CACHE", "1"), ("SQLITE_OMIT_JSON", "1"), ("SQLITE_OMIT_COMPILEOPTION_DIAGS", "1"), ("HAVE_LOCALTIME_R", "0"), ("SQLITE_DEFAULT_JOURNAL_SIZE_LIMIT", "1048576"), ("SQLITE_MAX_EXPR_DEPTH", "1000"),
        // as on Android: renaming a table leaves what others say about it alone
        ("SQLITE_DEFAULT_LEGACY_ALTER_TABLE", "1"), ("SQLITE_MAX_PAGE_COUNT", "1073741823"),
    ] { b.define(k, v); }
    if std::env::var("CARGO_CFG_TARGET_ARCH").as_deref() == Ok("wasm32") { b.compiler("clang").include("sqlite/include").flag("-nostdlibinc").flag("-fno-builtin-printf").opt_level_str("z"); } else { b.opt_level(2); }
    b.compile("sqlite3");
}

/// A JSON object that has nothing but texts in it, as lines: a key, and its text below it. It is the only JSON here, so there is no crate for it.
fn lines(p: &std::path::Path) -> String {
    let (t, mut s, mut n) = (std::fs::read_to_string(p).unwrap(), String::new(), 0);
    let bad = |c: &str, what: &str| -> ! { panic!("{}:{}: {what}", p.display(), t[..t.len() - c.len()].lines().count()) };
    let mut c = t.trim_start().strip_prefix('{').unwrap_or_else(|| bad(&t, "this is no object")).trim_start();
    while !c.starts_with('}') {
        // (between a key and its text stands a colon, between two pairs a comma)
        if n > 0 { c = c.strip_prefix(if n % 2 == 1 { ':' } else { ',' }).unwrap_or_else(|| bad(c, "a colon or a comma is missing")).trim_start(); }
        c = c.strip_prefix('"').unwrap_or_else(|| bad(c, "here has to be a text"));
        let mut w = String::new();
        loop {
            let x = c.chars().next().unwrap_or_else(|| bad(c, "a text without an end")); c = &c[x.len_utf8()..];
            match x {
                '"' => break,
                '\\' => { let e = c.chars().next().unwrap_or(' '); if !matches!(e, '"' | '\\' | '/') { bad(c, "only \\\", \\\\ and \\/ are known here"); } w.push(e); c = &c[1..]; }
                x if x < ' ' => bad(c, "a text has one line"),
                x => w.push(x),
            }
        }
        if w.is_empty() || n % 2 == 0 && w.starts_with('#') { bad(c, "a text that is empty or begins with #"); }
        s.push_str(&w); s.push('\n'); n += 1; c = c.trim_start();
    }
    if n % 2 == 1 || !c[1..].trim().is_empty() { bad(c, "something is missing or left over"); }
    s
}
