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
  "markThrough": "2026-12-24",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "8bab41ee1bc852acd65663191cc913aad7f755068ceab2b910c57130f61265bf",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-24",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.2127372522643822,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536813930704266,
      "adaptiveDynamicFx": 0.006536813930704266
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719241094125272,
      "adaptiveDynamicFx": 0.06719241094125272
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.049193815921003026,
      "adaptiveDynamicFx": 0.049193815921003026
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345673519241599,
      "adaptiveDynamicFx": -0.006931563344617864
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.05972641176139426,
      "adaptiveDynamicFx": 0.05551313364915322
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.0534931376175829,
      "adaptiveDynamicFx": 0.053493137617582454
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434139844799021,
      "adaptiveDynamicFx": -0.0026268794832819964
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.03593224950913998,
      "adaptiveDynamicFx": -0.02565242774629095
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.023959202641199884,
      "adaptiveDynamicFx": 0.021279844271412607
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488353070174925,
      "adaptiveDynamicFx": -0.007488353070174925
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.02427093900557853,
      "adaptiveDynamicFx": -0.02427093900557853
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.043072446349431304,
      "adaptiveDynamicFx": -0.043072446349431526
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066885728410302,
      "coreWealth": 0.9949013427868295
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.010160359953953,
      "coreWealth": 1.0106298582888606
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.022617965934822,
      "coreWealth": 1.0211650590356818
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316270040031599,
      "coreWealth": 1.0202486062123581
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406502545833567,
      "coreWealth": 1.0396615738782091
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332582706762774,
      "coreWealth": 1.052603008981457
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0341730051107756,
      "coreWealth": 1.0661040123210541
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852902633866128,
      "coreWealth": 1.1159816930951476
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.052489938515939,
      "coreWealth": 1.07612145032433
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318098837361973,
      "coreWealth": 1.070535987451802
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474759367329813,
      "coreWealth": 1.080007134802637
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674429847610793,
      "coreWealth": 1.091007263291986
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996194732549804,
      "coreWealth": 1.087174788510564
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028350896883383,
      "coreWealth": 1.0956391580443565
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.12859353076893,
      "coreWealth": 1.1198777622986338
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262063315174773,
      "coreWealth": 1.1193562453423003
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.099226117752412,
      "coreWealth": 1.080481208769566
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943901775280325,
      "coreWealth": 1.0858314505030031
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.069484934443741,
      "coreWealth": 1.0617291247358613
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.090735347280417,
      "coreWealth": 1.0866514462472814
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973450391190889,
      "coreWealth": 1.09051533057924
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.123423416257394,
      "coreWealth": 1.107181917628886
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539746150225392,
      "coreWealth": 1.1232398114268594
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341613139741866,
      "coreWealth": 1.0924328412164295
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586700934493575,
      "coreWealth": 1.1320691690106977
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808531219781453,
      "coreWealth": 1.1388974129665559
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331167592362737,
      "coreWealth": 1.179212953342854
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2187996268660395,
      "coreWealth": 1.1702364864508574
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2191189673905138,
      "coreWealth": 1.1878205249771023
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341892504960004,
      "coreWealth": 1.1960139780352912
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508560245283515,
      "coreWealth": 1.2231705805065258
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736876874091536,
      "coreWealth": 1.2294192135876088
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.276469531556709,
      "coreWealth": 1.2199535360321287
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555867249335713,
      "coreWealth": 1.1976504616686097
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346760022259105,
      "coreWealth": 1.2751999456171583
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712201679543297,
      "coreWealth": 1.297065789456115
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903454821564896,
      "coreWealth": 1.326513804241246
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.4643530659488249,
      "coreWealth": 1.4037203288083897
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.512354501174107,
      "coreWealth": 1.4516379436874063
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4495528948007539,
      "coreWealth": 1.4054845008329926
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017308831214446,
      "coreWealth": 1.3797708766985897
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721340260668128,
      "coreWealth": 1.4657787798228603
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.52128652579679,
      "coreWealth": 1.5395855114817623
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512644219867604,
      "coreWealth": 1.537052105271553
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825101753627462,
      "coreWealth": 1.559444108048084
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118008967993385,
      "coreWealth": 1.5781464475182811
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6663854420018354,
      "coreWealth": 1.6465185634768802
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.702472004440068,
      "coreWealth": 1.6761303558236746
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333622134450095,
      "coreWealth": 1.689853637365112
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.766717832560829,
      "coreWealth": 1.7116083518305447
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.797501338554701,
      "coreWealth": 1.7295305005869999
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583163067273646,
      "coreWealth": 1.6739443332128483
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.82139847525561,
      "coreWealth": 1.7464947560571622
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8102104588313468,
      "coreWealth": 1.7190656907382078
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.857284307661535,
      "coreWealth": 1.7648634659697968
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189118398005695,
      "coreWealth": 1.7159751183798304
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182457974774195,
      "coreWealth": 1.7230158059371758
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712240756341232,
      "coreWealth": 1.7612499264131594
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766040186258208,
      "coreWealth": 1.7256980814796035
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.865972227620326,
      "coreWealth": 1.723930351429598
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8382108362438436,
      "coreWealth": 1.6707013977232754
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.876815727411995,
      "coreWealth": 1.705570880674109
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.847891365243904,
      "coreWealth": 1.673981549475506
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905771104894086,
      "coreWealth": 1.612271197442038
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234450452825781,
      "coreWealth": 1.6435637171048885
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.849169336117956,
      "coreWealth": 1.678850806226624
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019161364874408,
      "coreWealth": 1.644486137959111
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557726970086985,
      "coreWealth": 1.718876812953301
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8625326398501194,
      "coreWealth": 1.6668168247590514
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8969984639006165,
      "coreWealth": 1.7121834266611922
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9430132624888536,
      "coreWealth": 1.7257749308052137
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372886262572333,
      "coreWealth": 1.7324926526559465
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779946104332398,
      "coreWealth": 1.768377834724097
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865899425489135,
      "coreWealth": 1.807509766249711
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9922070882856928,
      "coreWealth": 1.7807225724142566
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577658697944604,
      "coreWealth": 1.7351734808207606
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.943824515531705,
      "coreWealth": 1.7230631556860614
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746244409457616,
      "coreWealth": 1.7904257173056448
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.047175431924037,
      "coreWealth": 1.8643809075708513
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0671776796760515,
      "coreWealth": 1.8480240495127602
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.126942438631232,
      "coreWealth": 1.8970281406195646
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.203933323868736,
      "coreWealth": 1.954163340419302
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.17283767255622,
      "coreWealth": 1.901972096975073
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.208616017941926,
      "coreWealth": 1.9407440090481882
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2651040994334837,
      "coreWealth": 1.9826939395852798
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2742158266697516,
      "coreWealth": 2.004951235594836
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796373384854594,
      "coreWealth": 2.036308034598704
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.3261509700904486,
      "coreWealth": 2.0921731276788362
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3630058410838495,
      "coreWealth": 2.0761666964579963
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.42697726586717,
      "coreWealth": 2.121625872510343
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4399296361185865,
      "coreWealth": 2.078305254244356
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.492208523614326,
      "coreWealth": 2.1238528204283327
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.485543073295078,
      "coreWealth": 2.1215646789009046
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.485677936154623,
      "coreWealth": 2.106205406358295
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.47864695816846,
      "coreWealth": 2.1092526157857048
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.4681288039107345,
      "coreWealth": 2.147604991732384
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354391759873733,
      "coreWealth": 2.2245677499061416
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867959414878126,
      "coreWealth": 2.234695770563711
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.639458493369745,
      "coreWealth": 2.2865938858667487
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.8306483690658033,
      "coreWealth": 2.4363974877094905
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.9596092697568017,
      "coreWealth": 2.5292186331678552
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.014179289552933,
      "coreWealth": 2.543130374339047
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.033882418722523,
      "coreWealth": 2.5810589535806527
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.2377362929487687,
      "coreWealth": 2.763993450935985
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.397012896144841,
      "coreWealth": 2.897069897349855
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.283359935233301,
      "coreWealth": 2.733257722164194
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.47946324268591,
      "coreWealth": 2.9254650727719693
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655906487622287,
      "coreWealth": 3.0606351287305267
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612681000724207,
      "coreWealth": 2.9644386960698803
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.4828692456092556,
      "coreWealth": 2.8805754149083853
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.566316015637611,
      "coreWealth": 3.014097891293147
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.539610182152697,
      "coreWealth": 3.003131980237984
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.453700519318144,
      "coreWealth": 2.9514784168859984
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.30494118899281,
      "coreWealth": 2.831806116564071
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464390239763318,
      "cagr": 0.13434190022596693,
      "annVol": 0.10537012518533571,
      "sharpe": 1.251721807789586,
      "mdd": -0.14543358003957385,
      "calmar": 0.9237337084696067
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900045508174435,
      "cagr": 0.1171154374615837,
      "annVol": 0.10244964752629772,
      "sharpe": 1.134713416685709,
      "mdd": -0.12440423667331013,
      "calmar": 0.9414103618442909
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.070410700863052,
      "cagr": 0.139387362330202,
      "annVol": 0.10277769659638573,
      "sharpe": 1.3244435294667065,
      "mdd": -0.12730444946351127,
      "calmar": 1.0949135157302887
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954160979077984,
      "cagr": 0.1106412232862819,
      "annVol": 0.10107649865698777,
      "sharpe": 1.0914834240374152,
      "mdd": -0.10510085417326565,
      "calmar": 1.0527147867312534
    }
  ]
} as PdsCanonicalSummary;
