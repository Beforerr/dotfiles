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

Pkg.add(url="https://github.com/Beforerr/CompactStackTraces.jl")

# REPL autoloads (`pkg> autoloads status`); Test and other stdlibs autoload by default.
using Autoloads
Autoloads.add([
    "About",
    "BenchmarkTools",
    "Chairmarks",
    "CodeTracking",
    "https://github.com/Beforerr/CompactStackTraces.jl",
    "DispatchDoctor",
    "TestItems",
])

# `release` branch vendors deps with rewritten UUIDs, so it never conflicts with project envs.
testrunner = (; url="https://github.com/aviatesk/JETLS.jl", subdir="TestRunner", rev="release")
Pkg.add(; testrunner...)
Pkg.Apps.add(; testrunner...)

Pkg.activate("runic"; shared=true)
Pkg.add("Runic")
