param(
  [string]$PlatformRoot = (Get-Location).Path,
  [switch]$CheckOnly
)

$ErrorActionPreference = "Stop"
$PlatformRoot = (Resolve-Path $PlatformRoot).Path
$methodsRoot = Join-Path $PlatformRoot "public\methods"

if (-not (Test-Path $methodsRoot)) {
  throw "Missing rendered Methods directory: $methodsRoot"
}

$research = '<a href="https://research.slackquant.com/research/" target="_self">Research</a>'
$blog     = '<a href="https://research.slackquant.com/blog/" target="_self">Blog</a>'
$systems  = '<a href="https://research.slackquant.com/systems/" target="_self">Systems</a>'
$methods  = '<a href="https://research.slackquant.com/methods/" target="_self">Methods</a>'
$quantum  = '<a href="https://research.slackquant.com/quantum/" target="_self">Quantum Lab</a>'
$about    = '<a href="https://research.slackquant.com/about/" target="_self">About</a>'
$githubHref = 'href="https://github.com/slackquant80/slackquant-research"'
$oldFilter = 'var filterRegex = new RegExp("https:\/\/research\.slackquant\.com\/methods\/");'
$newFilter = 'var filterRegex = new RegExp("https:\/\/research\.slackquant\.com\/");'
$oldRel = 'link.setAttribute("rel", "noopener");'
$newRel = 'link.setAttribute("rel", "noopener noreferrer");'


$bootstrapDir = Join-Path $methodsRoot "site_libs\bootstrap"
if (-not (Test-Path $bootstrapDir)) {
  throw "Missing Methods Bootstrap directory: $bootstrapDir"
}
$platformBootstrapFiles = @(
  Get-ChildItem $bootstrapDir -File -Filter "bootstrap-*.min.css" | Where-Object {
    [System.IO.File]::ReadAllText($_.FullName).Contains(".sq-platform-header")
  }
)
if ($platformBootstrapFiles.Count -ne 1) {
  throw "Expected exactly one Methods Bootstrap bundle containing SlackQuant platform styles; found $($platformBootstrapFiles.Count)"
}
$platformBootstrapName = $platformBootstrapFiles[0].Name
$bootstrapHrefPattern = '((?:\.\./)*site_libs/bootstrap/)bootstrap-[A-Za-z0-9]+\.min\.css'

function Count-Token([string]$Text, [string]$Token) {
  return ([regex]::Matches($Text, [regex]::Escape($Token))).Count
}

function Find-PlatformNavRange([string]$Text, [string]$Path) {
  $cursor = 0
  while ($cursor -lt $Text.Length) {
    $navStart = $Text.IndexOf("<nav", $cursor, [System.StringComparison]::OrdinalIgnoreCase)
    if ($navStart -lt 0) {
      return $null
    }

    $openEnd = $Text.IndexOf(">", $navStart)
    if ($openEnd -lt 0) {
      throw "Malformed nav opening tag in Methods HTML: $Path"
    }

    $openTag = $Text.Substring($navStart, $openEnd - $navStart + 1)
    if ($openTag -match '\bsq-platform-nav-links\b') {
      $navEnd = $Text.IndexOf("</nav>", $openEnd, [System.StringComparison]::OrdinalIgnoreCase)
      if ($navEnd -lt 0) {
        throw "Malformed Methods platform navigation (closing nav missing): $Path"
      }
      return @{
        Start = $navStart
        End = $navEnd
      }
    }

    $cursor = $openEnd + 1
  }

  return $null
}

function Relative-MethodPath([string]$Path) {
  $rel = $Path.Substring($methodsRoot.Length)
  return $rel.TrimStart([char[]]@('\','/'))
}

$headerFiles = 0
$changedFiles = 0
$missingSystems = @()
$staleFilters = @()
$staleRel = @()
$staleBootstrap = @()

Get-ChildItem $methodsRoot -Recurse -File -Filter *.html | ForEach-Object {
  $path = $_.FullName
  $text = [System.IO.File]::ReadAllText($path)

  $navRange = Find-PlatformNavRange -Text $text -Path $path
  if ($null -eq $navRange) {
    return
  }

  $headerFiles += 1
  $next = $text

  if (-not $next.Contains($systems)) {
    if (-not $next.Contains($research)) {
      throw "Research anchor missing from Methods platform header: $path"
    }
    if ($CheckOnly) {
      $missingSystems += Relative-MethodPath $path
    } else {
      $next = $next.Replace($research, $research + "`r`n      " + $systems)
    }
  }

  if ($next.Contains($oldFilter)) {
    if ($CheckOnly) { $staleFilters += Relative-MethodPath $path }
    else { $next = $next.Replace($oldFilter, $newFilter) }
  } elseif (-not $next.Contains($newFilter)) {
    $staleFilters += Relative-MethodPath $path
  }

  if ($next.Contains($oldRel)) {
    if ($CheckOnly) { $staleRel += Relative-MethodPath $path }
    else { $next = $next.Replace($oldRel, $newRel) }
  } elseif (-not $next.Contains($newRel)) {
    $staleRel += Relative-MethodPath $path
  }


  $bootstrapMatch = [regex]::Match($next, $bootstrapHrefPattern)
  if (-not $bootstrapMatch.Success) {
    $staleBootstrap += Relative-MethodPath $path
  } else {
    $currentBootstrapName = [System.IO.Path]::GetFileName($bootstrapMatch.Value)
    if ($currentBootstrapName -ne $platformBootstrapName) {
      if ($CheckOnly) {
        $staleBootstrap += Relative-MethodPath $path
      } else {
        $replacement = $bootstrapMatch.Groups[1].Value + $platformBootstrapName
        $next = $next.Substring(0, $bootstrapMatch.Index) + $replacement + $next.Substring($bootstrapMatch.Index + $bootstrapMatch.Length)
      }
    }
  }

  $navRange = Find-PlatformNavRange -Text $next -Path $path
  if ($null -eq $navRange) {
    throw "Methods platform navigation disappeared during normalization: $path"
  }
  $nav = $next.Substring($navRange.Start, $navRange.End - $navRange.Start)

  # Header-only projection from the canonical Methods source. Do not rerender
  # scientific content solely for the new platform navigation destination.
  if ((Count-Token $nav $quantum) -eq 0) {
    if ($CheckOnly) {
      throw "Quantum Lab missing from Methods platform header: $path"
    }
    if ((Count-Token $nav $methods) -ne 1) {
      throw "Expected one Methods anchor before Quantum Lab insertion: $path"
    }
    $offset = $nav.IndexOf($methods) + $methods.Length
    $absolute = $navRange.Start + $offset
    $next = $next.Insert($absolute, "`r`n      " + $quantum)
    $navRange = Find-PlatformNavRange -Text $next -Path $path
    $nav = $next.Substring($navRange.Start, $navRange.End - $navRange.Start)
  }

  if ((Count-Token $nav $blog) -eq 0) {
    if ($CheckOnly) { throw "Blog missing from Methods platform header: $path" }
    if ((Count-Token $nav $research) -ne 1) { throw "Expected one Research anchor: $path" }
    $absolute = $navRange.Start + $nav.IndexOf($research) + $research.Length
    $next = $next.Insert($absolute, "`r`n      " + $blog)
    $navRange = Find-PlatformNavRange -Text $next -Path $path
    $nav = $next.Substring($navRange.Start, $navRange.End - $navRange.Start)
  }

  # The extra peer destination must wrap on narrow screens. Match the
  # source-owned Quarto header without rewriting scientific content or CSS.
  $plainNav = '<nav class="sq-platform-nav-links" aria-label="Primary">'
  $wrappedNav = '<nav class="sq-platform-nav-links" aria-label="Primary" style="flex-wrap:wrap;row-gap:8px">'
  if ((Count-Token $nav $wrappedNav) -ne 1) {
    if ($CheckOnly -or (Count-Token $nav $plainNav) -ne 1) {
      throw "Methods responsive navigation contract mismatch: $path"
    }
    $next = $next.Substring(0, $navRange.Start) + $nav.Replace($plainNav, $wrappedNav) + $next.Substring($navRange.End)
    $navRange = Find-PlatformNavRange -Text $next -Path $path
    $nav = $next.Substring($navRange.Start, $navRange.End - $navRange.Start)
  }

  foreach ($pair in @(
    @{Name="Research"; Token=$research},
    @{Name="Blog"; Token=$blog},
    @{Name="Systems"; Token=$systems},
    @{Name="Methods"; Token=$methods},
    @{Name="Quantum Lab"; Token=$quantum},
    @{Name="About"; Token=$about}
  )) {
    if ((Count-Token $nav $pair.Token) -ne 1) {
      throw "Methods navigation contract mismatch ($($pair.Name)): $path"
    }
  }

  if ((Count-Token $nav $githubHref) -ne 1) {
    throw "Methods GitHub navigation contract mismatch: $path"
  }

  $positions = @(
    $nav.IndexOf($research),
    $nav.IndexOf($blog),
    $nav.IndexOf($systems),
    $nav.IndexOf($methods),
    $nav.IndexOf($quantum),
    $nav.IndexOf($about),
    $nav.IndexOf($githubHref)
  )
  for ($i = 1; $i -lt $positions.Count; $i++) {
    if ($positions[$i] -le $positions[$i - 1]) {
      throw "Methods navigation order must be Research -> Blog -> Systems -> Methods -> Quantum Lab -> About -> GitHub: $path"
    }
  }

  if (-not $CheckOnly -and $next -ne $text) {
    $enc = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($path, $next, $enc)
    $changedFiles += 1
  }
}

if ($headerFiles -eq 0) {
  throw "No rendered Methods platform headers found under $methodsRoot"
}
if ($missingSystems.Count -gt 0) {
  throw ("Systems is missing from {0} rendered Methods header(s):`n{1}" -f $missingSystems.Count, ($missingSystems -join "`n"))
}
if ($staleFilters.Count -gt 0) {
  throw ("Methods first-party host filter is stale/missing in {0} rendered HTML file(s). Example: {1}" -f $staleFilters.Count, $staleFilters[0])
}
if ($staleRel.Count -gt 0) {
  throw ("Methods external rel policy is stale in {0} rendered HTML file(s). Example: {1}" -f $staleRel.Count, $staleRel[0])
}

if ($staleBootstrap.Count -gt 0) {
  throw ("Methods platform Bootstrap bundle is stale/missing in {0} rendered HTML file(s). Example: {1}" -f $staleBootstrap.Count, $staleBootstrap[0])
}

$mode = if ($CheckOnly) { "CHECK" } else { "NORMALIZE" }
Write-Host "METHODS_NAVIGATION_${mode}_PASS headers=$headerFiles changed=$changedFiles first_party=canonical_host nav_match=attribute_order_independent bootstrap=$platformBootstrapName" -ForegroundColor Green
