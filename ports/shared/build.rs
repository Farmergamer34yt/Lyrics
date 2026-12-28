// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The two listeners are plain C files (see ../../listeners). They become part of the program: it starts itself once more
// to run one of them, so a listener can never take the window down with it.
use std::{env, fs, path::Path};

fn main() {
    let root = Path::new("../..").canonicalize().expect("the project folder");
    let arch = env::var("CARGO_CFG_TARGET_ARCH").unwrap_or_default();
    for (name, fast) in [("lyricsync", false), ("ears", true)] {
        let file = root.join("listeners").join(format!("{name}.c"));
        println!("cargo:rerun-if-changed={}", file.display());
        // once for every processor, and once for those that can do more at a time. The program picks one when it runs
        for (kind, flags) in [("plain", &[][..]), ("quick", &["-mavx2", "-mfma"][..])] {
            if kind == "quick" && arch != "x86_64" {
                continue;
            }
            let mut c = cc::Build::new();
            c.file(&file)
                .define("main", Some(format!("{name}_{kind}").as_str()))
                .define("lineUp", Some(format!("lineUp_{kind}").as_str()))
                .opt_level(3)
                .warnings(false)
                .flag("-w");
            if fast {
                c.flag("-ffast-math");
            }
            for f in flags {
                c.flag(f);
            }
            c.compile(&format!("{name}_{kind}"));
        }
    }
    if env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("linux") {
        println!("cargo:rustc-link-lib=m");
        println!("cargo:rustc-link-lib=pthread");
    }
    if env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("gnu") && env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        // (the compiler knows where its own libraries are. Taken as a whole, so that no extra DLL is needed)
        let o = cc::Build::new().get_compiler().to_command().arg("-print-file-name=libwinpthread.a").output().expect("the C compiler");
        let lib = String::from_utf8_lossy(&o.stdout).trim().to_string();
        if let Some(d) = Path::new(&lib).parent() {
            println!("cargo:rustc-link-search=native={}", d.display());
        }
        println!("cargo:rustc-link-lib=static=winpthread");
    }
    println!("cargo:rerun-if-changed=../../VERSION");
    let version = fs::read_to_string(root.join("VERSION")).unwrap_or_default();
    println!("cargo:rustc-env=LYRICS_VERSION={}", version.trim());
}
