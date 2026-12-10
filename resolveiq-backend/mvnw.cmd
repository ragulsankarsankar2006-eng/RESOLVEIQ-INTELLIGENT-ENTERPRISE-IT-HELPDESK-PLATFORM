@echo off
setlocal

if "%JAVA_HOME%"=="" (
    if exist "C:\Program Files\Java\jdk-25.0.5.1\bin\java.exe" set "JAVA_HOME=C:\Program Files\Java\jdk-25.0.5.1"
)

set "MAVEN_VERSION=3.9.9"
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%"

if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo Downloading Apache Maven %MAVEN_VERSION%...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference = 'Stop'; $archive = Join-Path $env:TEMP 'apache-maven-%MAVEN_VERSION%-bin.zip'; Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile $archive; New-Item -ItemType Directory -Force -Path (Split-Path '%MAVEN_HOME%') | Out-Null; Expand-Archive -Path $archive -DestinationPath (Split-Path '%MAVEN_HOME%') -Force; Remove-Item $archive"
    if errorlevel 1 exit /b %errorlevel%
)

if exist "%~dp0target" (
    attrib -R /S /D "%~dp0target\*" >nul 2>&1
)

call "%MAVEN_HOME%\bin\mvn.cmd" %*
exit /b %errorlevel%
