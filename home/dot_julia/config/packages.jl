using Pkg
Pkg.add([
    "Revise",

    "SnoopCompileCore",
    "SnoopCompile",
    "AbstractTrees",

    # Development
    # "About",
    "Aqua",
    "LiveServer",
    "JET",
    "DispatchDoctor",
    "CodeTracking",
    "ReferenceRevision",
    "BenchmarkTools",
    "Chairmarks",
    "RegressionTests",
    # "PkgCacheInspector",
    # "MethodAnalysis",
    "PackageCompiler",
    "PrecompileAfterUpdate",
    "TestItems",
    "TestItemRunner",
    "TestEnv",
    # "InteractiveErrors",
    # "Infiltrator",

    # Interactive
    "Autoloads",
])

cst = expanduser("~/.julia/dev/CompactStackTraces")
Pkg.develop(path=cst)

# REPL autoloads (`pkg> autoloads status`); Test and other stdlibs autoload by default.
using Autoloads
Autoloads.add([
    "About",
    "BenchmarkTools",
    "Chairmarks",
    "CodeTracking",
    cst,
    "DispatchDoctor",
    "TestItems",
])

# `release` branch vendors deps with rewritten UUIDs, so it never conflicts with project envs.
testrunner = (; url="https://github.com/aviatesk/JETLS.jl", subdir="TestRunner", rev="release")
Pkg.add(; testrunner...)
Pkg.Apps.add(; testrunner...)

Pkg.activate("runic"; shared=true)
Pkg.add("Runic")
