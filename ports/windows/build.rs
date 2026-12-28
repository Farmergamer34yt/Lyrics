// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The icon, the version and the manifest become part of Lyrics.exe.
fn main() {
    println!("cargo:rerun-if-changed=lyrics.ico");
    println!("cargo:rerun-if-changed=lyrics.manifest");
    println!("cargo:rerun-if-changed=../../VERSION");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() != Ok("windows") {
        return;
    }
    let version = std::fs::read_to_string("../../VERSION").unwrap_or_default();
    let n: Vec<u64> = version.trim().split('.').filter_map(|x| x.parse().ok()).chain([0; 4]).take(4).collect();
    let n = n.iter().fold(0, |a, x| a << 16 | x);
    let mut r = winresource::WindowsResource::new();
    r.set_icon("lyrics.ico").set_manifest_file("lyrics.manifest");
    r.set("ProductName", "Lyrics").set("FileDescription", "Lyrics").set("ProductVersion", version.trim()).set("FileVersion", version.trim());
    r.set("OriginalFilename", "Lyrics.exe").set("LegalCopyright", "Copyright (c) 2026 Joriel Fairbanks. MIT License. Credits are in NOTICES.txt");
    // (the same name as in the installer: programs without one are taken for suspicious more often)
    r.set("CompanyName", "Joriel Fairbanks").set("InternalName", "Lyrics");
    r.set_version_info(winresource::VersionInfo::FILEVERSION, n).set_version_info(winresource::VersionInfo::PRODUCTVERSION, n);
    r.compile().expect("the icon and the version of Lyrics.exe");
}
