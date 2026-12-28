; Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
; The installer for Windows. package.py starts it with
;   makensis -DVERSION=7.1 -DFILES=<folder with the app> -DOUT=<setup.exe> setup.nsi
; It installs for one person, so it needs no administrator. /S installs without questions.
; The app updates itself with /S /AGAIN=1: then the new one is opened at the end. /AGAIN=quiet opens it without its window.
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "WinMessages.nsh"

!define NAME "Lyrics"
!define GONE "Software\Microsoft\Windows\CurrentVersion\Uninstall\Lyrics"

Name "${NAME}"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Lyrics"
InstallDirRegKey HKCU "Software\Lyrics" "Folder"
SetCompressor /SOLID lzma
BrandingText "Lyrics ${VERSION}"
VIProductVersion "${VERSION_FULL}"
VIAddVersionKey "ProductName" "${NAME}"
VIAddVersionKey "FileDescription" "Installs Lyrics"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 Joriel Fairbanks. MIT License"
VIAddVersionKey "CompanyName" "Joriel Fairbanks"
VIAddVersionKey "OriginalFilename" "Lyrics-Windows-setup.exe"

!define MUI_ICON "lyrics.ico"
!define MUI_UNICON "lyrics.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Lyrics ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "Lyrics turns the music you play into a show of words.$\r$\n$\r$\nIt is installed for you alone and needs no administrator."
!define MUI_FINISHPAGE_TITLE "Ready"
!define MUI_FINISHPAGE_TEXT "Play a song in any player or browser, then open Lyrics.$\r$\n$\r$\nCtrl Alt Shift L shows and hides it."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Lyrics.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Lyrics now"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; A program that runs cannot be written over. It is asked to end, and then it gets up to 20 seconds to do so.
; $1 is "yes" when its file is free
!macro Close
  StrCpy $1 "yes"
  ${If} ${FileExists} "$INSTDIR\Lyrics.exe"
    nsExec::Exec /TIMEOUT=8000 '"$INSTDIR\Lyrics.exe" --quit'
    Pop $0
    StrCpy $1 "no"
    ${For} $2 1 80
      Sleep 250
      ClearErrors
      FileOpen $0 "$INSTDIR\Lyrics.exe" a
      ${IfNot} ${Errors}
        FileClose $0
        StrCpy $1 "yes"
        ${Break}
      ${EndIf}
    ${Next}
  ${EndIf}
!macroend

; Opens the app when it was the app that has started this
!macro Again
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/AGAIN=" $1
  ${IfNot} ${Errors}
    ${If} $1 == "quiet"
      Exec '"$INSTDIR\Lyrics.exe" --quiet'
    ${Else}
      Exec '"$INSTDIR\Lyrics.exe"'
    ${EndIf}
  ${EndIf}
!macroend

Section "Lyrics" Main
  SectionIn RO
  !insertmacro Close
  ${If} $1 == "no"
    ; nothing was touched yet, so the old one still works
    !insertmacro Again
    SetErrorLevel 3
    MessageBox MB_OK|MB_ICONEXCLAMATION "Lyrics is still open. Close it, and start this once more." /SD IDOK
    Abort "Lyrics is still open"
  ${EndIf}
  ; files of the version before that are not part of this one
  RMDir /r "$INSTDIR\web"
  RMDir /r "$INSTDIR\sync"
  SetOutPath "$INSTDIR"
  File /r "${FILES}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateShortcut "$SMPROGRAMS\Lyrics.lnk" "$INSTDIR\Lyrics.exe" "" "" 0 "" "" "Turns the music you play into a show of words"

  ; files that end in .lyrpack open with a double click
  WriteRegStr HKCU "Software\Classes\.lyrpack" "" "Lyrics.Pack"
  WriteRegStr HKCU "Software\Classes\.lyrpack" "Content Type" "application/x-lyrpack"
  WriteRegStr HKCU "Software\Classes\Lyrics.Pack" "" "Lyrics pack"
  WriteRegStr HKCU "Software\Classes\Lyrics.Pack\DefaultIcon" "" "$INSTDIR\Lyrics.exe,0"
  WriteRegStr HKCU "Software\Classes\Lyrics.Pack\shell\open\command" "" '"$INSTDIR\Lyrics.exe" "%1"'

  WriteRegStr HKCU "Software\Lyrics" "Folder" "$INSTDIR"
  WriteRegStr HKCU "${GONE}" "DisplayName" "Lyrics"
  WriteRegStr HKCU "${GONE}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${GONE}" "DisplayIcon" "$INSTDIR\Lyrics.exe"
  WriteRegStr HKCU "${GONE}" "Publisher" "Joriel Fairbanks"
  WriteRegStr HKCU "${GONE}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${GONE}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${GONE}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${GONE}" "NoModify" 1
  WriteRegDWORD HKCU "${GONE}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${GONE}" "EstimatedSize" "$0"
  ${RefreshShellIcons}
  !insertmacro Again
SectionEnd

Section /o "Shortcut on the desktop" Desk
  CreateShortcut "$DESKTOP\Lyrics.lnk" "$INSTDIR\Lyrics.exe"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${Main} "The app, an entry in the Start menu, and .lyrpack files that open with a double click."
  !insertmacro MUI_DESCRIPTION_TEXT ${Desk} "Puts Lyrics on the desktop, too."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; Settings, mods and songs stay in the folder Lyrics under %LOCALAPPDATA%
Section "Uninstall"
  !insertmacro Close
  RMDir /r "$INSTDIR\web"
  RMDir /r "$INSTDIR\sync"
  Delete "$INSTDIR\Lyrics.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\NOTICES.txt"
  Delete "$INSTDIR\NOTICES-window.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Lyrics.lnk"
  Delete "$DESKTOP\Lyrics.lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Lyrics"
  DeleteRegKey HKCU "Software\Classes\Lyrics.Pack"
  DeleteRegKey HKCU "Software\Classes\.lyrpack"
  DeleteRegKey HKCU "${GONE}"
  DeleteRegKey HKCU "Software\Lyrics"
SectionEnd
