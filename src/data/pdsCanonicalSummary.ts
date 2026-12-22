export type PdsCanonicalMonthlyReturnRow = {
  holdingMonth: string;
  coreDynamicFx: number;
  adaptiveDynamicFx: number;
};

export type PdsCanonicalCumulativeRow = {
  holdingMonth: string;
  coreDynamicFxWealth: number;
  coreWealth: number;
};

export type PdsCanonicalPerformanceRow = {
  label: string;
  supportStart: string;
  supportEnd: string;
  cumulativeReturn: number;
  cagr: number;
  annVol: number;
  sharpe: number;
  mdd: number;
  calmar: number;
};

export type PdsCanonicalSummary = {
  contract: "PDS_CANONICAL_PLATFORM_SUMMARY_V1";
  generatedAt: string;
  systemAsOfKst: string;
  officialSignal: string;
  holdingMonth: string;
  executionClose: string;
  markThrough: string;
  completedThrough: string;
  coreProviders: string[];
  coreVersionId?: string;
  coreSharedViewSha256?: string;
  adaptiveState: string | null;
  adaptiveRiskBudget: number | null;
  previewAvailable: boolean;
  previewSignal: string | null;
  previewHolding: string | null;
  previewThrough: string | null;
  adaptivePreviewAvailable: boolean;
  adaptivePreviewState: string | null;
  adaptivePreviewRiskBudget: number | null;
  officialFxHedge: number;
  officialFxZscore: number;
  previewFxAvailable: boolean;
  previewFxHedge: number | null;
  previewFxZscore: number | null;
  recentMonthlyReturns: PdsCanonicalMonthlyReturnRow[];
  cumulativePath: PdsCanonicalCumulativeRow[];
  performance: PdsCanonicalPerformanceRow[];
};

// Generated from the current PDS public dashboard.
// PREVIEW_UNAVAILABLE_IS_VALID_AT_MONTH_END: empty Preview arrays bind as explicit null state.
// MONTH_END_UNAVAILABLE_IS_VALID: current Adaptive/Preview states bind as explicit nulls until their execution clocks open.
// Do not hand-edit numerical values; refresh through the PDS publication workflow.
export const pdsCanonicalSummary: PdsCanonicalSummary = {
  "contract": "PDS_CANONICAL_PLATFORM_SUMMARY_V1",
  "generatedAt": "",
  "systemAsOfKst": "",
  "officialSignal": "2026-11",
  "holdingMonth": "2026-12",
  "executionClose": "2026-12-01",
  "markThrough": "2026-12-21",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "c9e4e72d4e3bedf2bdab00f9bfd66abca2d8fd2e06e67e6f6a80babb419ca56a",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-21",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.13467714468051997,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536838204772577,
      "adaptiveDynamicFx": 0.006536838204772577
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719238467485056,
      "adaptiveDynamicFx": 0.06719238467485056
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.04919382721872756,
      "adaptiveDynamicFx": 0.04919382721872756
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345674054920844,
      "adaptiveDynamicFx": -0.006931559591593861
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.059726404495155316,
      "adaptiveDynamicFx": 0.055513132564665835
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.0534931897695905,
      "adaptiveDynamicFx": 0.05349318976959072
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434160038117927,
      "adaptiveDynamicFx": -0.0026269450068368005
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.035932249190055776,
      "adaptiveDynamicFx": -0.025652389595045455
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.023959194160782404,
      "adaptiveDynamicFx": 0.02127980842813937
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488320977677709,
      "adaptiveDynamicFx": -0.007488320977677598
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.02427095672845969,
      "adaptiveDynamicFx": -0.02427095672845947
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04307244182426251,
      "adaptiveDynamicFx": -0.04307244182426262
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066885274075956,
      "coreWealth": 0.9949012978853707
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101605037656762,
      "coreWealth": 1.0106300021674242
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226179284275567,
      "coreWealth": 1.0211650215817056
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316268988181707,
      "coreWealth": 1.020248502187512
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406500749379026,
      "coreWealth": 1.0396613944034268
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332581174479412,
      "coreWealth": 1.0526028528843652
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0341728291793184,
      "coreWealth": 1.0661038309575535
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852902815980157,
      "coreWealth": 1.1159817118215545
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.052489841837982,
      "coreWealth": 1.0761213514756618
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318096877723248,
      "coreWealth": 1.070535784132967
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474758688582901,
      "coreWealth": 1.0800070648199733
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674426334923455,
      "coreWealth": 1.0910069042688333
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996193467427984,
      "coreWealth": 1.0871746634301487
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028348756673543,
      "coreWealth": 1.09563894541984
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1285932936702907,
      "coreWealth": 1.1198775270310244
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262060591541776,
      "coreWealth": 1.1193559746356287
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.0992258431950723,
      "coreWealth": 1.0804809388941987
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943898258337317,
      "coreWealth": 1.0858311015591378
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0694846967315446,
      "coreWealth": 1.0617288887475267
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907351152244795,
      "coreWealth": 1.0866512150601952
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973448917191735,
      "coreWealth": 1.0905151840967127
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1234233040063553,
      "coreWealth": 1.107181807000671
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539743542557148,
      "coreWealth": 1.1232395576052567
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341609696150554,
      "coreWealth": 1.092432509527077
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.158669656935748,
      "coreWealth": 1.1320687425186275
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808528717620088,
      "coreWealth": 1.1388971716405913
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.233116508845113,
      "coreWealth": 1.1792127138971507
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.218799136693465,
      "coreWealth": 1.1702360158092295
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2191186933565104,
      "coreWealth": 1.1878202579783657
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341890555938155,
      "coreWealth": 1.196013789161708
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508558119929585,
      "coreWealth": 1.2231703726752128
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736873071344859,
      "coreWealth": 1.2294188465298141
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764693730982941,
      "coreWealth": 1.219953384589491
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555863460372423,
      "coreWealth": 1.1976501002556046
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.33467565904275,
      "coreWealth": 1.2751996177269767
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712197464057319,
      "coreWealth": 1.2970653907044878
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903452591242051,
      "coreWealth": 1.326513591448514
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.464352765671542,
      "coreWealth": 1.4037200409643251
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.512354177176836,
      "coreWealth": 1.4516376326976579
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.449552409060207,
      "coreWealth": 1.4054840298596147
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017305652495513,
      "coreWealth": 1.3797705638065774
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721337091263955,
      "coreWealth": 1.465778464250672
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5212861016404107,
      "coreWealth": 1.5395850822233512
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512639080124133,
      "coreWealth": 1.537051596006102
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825097701804385,
      "coreWealth": 1.5594437087715443
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118004463181732,
      "coreWealth": 1.5781460064431587
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6663852083587367,
      "coreWealth": 1.646518332619289
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7024715954269323,
      "coreWealth": 1.6761299531390128
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333619292042082,
      "coreWealth": 1.6898533602589323
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667175473214143,
      "coreWealth": 1.7116080754886291
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.7975009428025,
      "coreWealth": 1.7295301197997845
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583161727478176,
      "coreWealth": 1.6739442056622322
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8213981487943365,
      "coreWealth": 1.7464944430213645
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8102102908814828,
      "coreWealth": 1.7190655312446692
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572841100293418,
      "coreWealth": 1.7648632781720202
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189116997886463,
      "coreWealth": 1.7159749862915137
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182452858478881,
      "coreWealth": 1.723015321104048
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.871223944590384,
      "coreWealth": 1.7612498030710078
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766038140340775,
      "coreWealth": 1.725697893339963
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659717900928403,
      "coreWealth": 1.7239299472076441
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.838210755688858,
      "coreWealth": 1.670701324508958
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768152332455816,
      "coreWealth": 1.7055704315965283
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8478914325615574,
      "coreWealth": 1.6739816104577088
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905767038067057,
      "coreWealth": 1.6122708312568406
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234445492383335,
      "coreWealth": 1.6435632699949787
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8491688914549747,
      "coreWealth": 1.6788504025195001
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019157495079958,
      "coreWealth": 1.6444857847893106
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557722604652935,
      "coreWealth": 1.718876408612635
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8625322939914717,
      "coreWealth": 1.666816515243376
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8969978938334784,
      "coreWealth": 1.7121829121328151
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.943012690764028,
      "coreWealth": 1.7257744230019856
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372881973253067,
      "coreWealth": 1.7324922690675446
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779939468402101,
      "coreWealth": 1.768377241454916
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865892396860563,
      "coreWealth": 1.807509126746062
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9922064565231765,
      "coreWealth": 1.780722007717034
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.957765183968447,
      "coreWealth": 1.7351728729711893
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438239965740594,
      "coreWealth": 1.7230626956667425
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746239209158751,
      "coreWealth": 1.7904252457856442
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0471744308719484,
      "coreWealth": 1.8643799959037752
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.06717674270889,
      "coreWealth": 1.848023211878964
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1269416664224376,
      "coreWealth": 1.8970274518835517
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.2039325081873993,
      "coreWealth": 1.9541626171784505
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1728368879349667,
      "coreWealth": 1.9019714101645515
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.208615175970602,
      "coreWealth": 1.9407432691953406
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2651032716541093,
      "coreWealth": 1.982693215012312
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.274215026728928,
      "coreWealth": 2.0049505303660835
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796365212467915,
      "coreWealth": 2.0363073045923623
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.326150340924571,
      "coreWealth": 2.0921725617981117
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3630050974737973,
      "coreWealth": 2.0761660431128144
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.426976489563983,
      "coreWealth": 2.121625193878116
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4399288861805766,
      "coreWealth": 2.078304615455376
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4922079740415644,
      "coreWealth": 2.123852352084008
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4855423356462465,
      "coreWealth": 2.121564049272
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.485677084356863,
      "coreWealth": 2.106204684599021
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.478645953721806,
      "coreWealth": 2.1092517610323567
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.4681280599008297,
      "coreWealth": 2.147604344343383
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354383896558153,
      "coreWealth": 2.2245670599870535
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867951039259127,
      "coreWealth": 2.234695047006023
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.639457683154312,
      "coreWealth": 2.2865931839675806
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.830647486002625,
      "coreWealth": 2.436396727638755
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.9596082665264234,
      "coreWealth": 2.529217775828649
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141783701942813,
      "coreWealth": 2.5431295986555917
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.0338815665205665,
      "coreWealth": 2.5810582285744466
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.2377353037961547,
      "coreWealth": 2.763992606515313
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970118949110772,
      "coreWealth": 2.897069043468988
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.2833589493004625,
      "coreWealth": 2.7332569014169397
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.47946217400917,
      "coreWealth": 2.9254641742492993
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655897043795544,
      "coreWealth": 3.06063434020524
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.6126799959524627,
      "coreWealth": 2.9644378715895656
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.482868278093969,
      "coreWealth": 2.8805746147058318
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.566314995405252,
      "coreWealth": 3.014097029036323
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.5396092840121525,
      "coreWealth": 3.0031312182233627
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.453699580244239,
      "coreWealth": 2.9514776143681036
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.3049403059956894,
      "coreWealth": 2.8318053599767072
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464386971095537,
      "cagr": 0.1343418886634058,
      "annVol": 0.10537011085531368,
      "sharpe": 1.2517218666522585,
      "mdd": -0.14543359697710145,
      "calmar": 0.9237335213854193
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900042685333336,
      "cagr": 0.11711542607461412,
      "annVol": 0.10244962424265285,
      "sharpe": 1.1347135515401037,
      "mdd": -0.1244043791064553,
      "calmar": 0.9414091924722049
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.0704104006298198,
      "cagr": 0.13938733270421166,
      "annVol": 0.10277769869164871,
      "sharpe": 1.3244432510233919,
      "mdd": -0.12730448731980293,
      "calmar": 1.0949129574203877
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954158375519345,
      "cagr": 0.11064119440774034,
      "annVol": 0.10107649330105675,
      "sharpe": 1.0914832188617505,
      "mdd": -0.10510086832763299,
      "calmar": 1.0527143701880406
    }
  ]
} as PdsCanonicalSummary;
