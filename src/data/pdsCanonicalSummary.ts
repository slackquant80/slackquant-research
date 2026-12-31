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
  "markThrough": "2026-12-30",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "c4c1fa346ca08a2d51bfd3b84a7f72743101ba62d3f50cc8a38cfa8e7d93f1fe",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-30",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.2864826626218132,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536819506210101,
      "adaptiveDynamicFx": 0.006536819506210101
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719240149902683,
      "adaptiveDynamicFx": 0.06719240149902683
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.04919380401730744,
      "adaptiveDynamicFx": 0.04919380401730744
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345674984089364,
      "adaptiveDynamicFx": -0.006931604972255534
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.05972642541513329,
      "adaptiveDynamicFx": 0.055513182193033694
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.053493184177277,
      "adaptiveDynamicFx": 0.053493184177276554
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434183198647976,
      "adaptiveDynamicFx": -0.002626954292301864
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.03593224648388671,
      "adaptiveDynamicFx": -0.025652394496513575
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02395919639613253,
      "adaptiveDynamicFx": 0.02127983871923589
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488312241513917,
      "adaptiveDynamicFx": -0.007488312241513806
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.02427097748060547,
      "adaptiveDynamicFx": -0.024270977480605804
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04307242958207158,
      "adaptiveDynamicFx": -0.04307242958207147
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066886665810597,
      "coreWealth": 0.9949014354292643
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101605967814098,
      "coreWealth": 1.0106300952263876
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226180880445892,
      "coreWealth": 1.021165180971957
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316270198460227,
      "coreWealth": 1.0202486218804778
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406501936604768,
      "coreWealth": 1.0396615130132052
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332583794965784,
      "coreWealth": 1.0526031198390948
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.034173141979562,
      "coreWealth": 1.06610415341578
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.085290520882274,
      "coreWealth": 1.1159819578726429
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524900903257086,
      "coreWealth": 1.0761216055426717
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318102551896626,
      "coreWealth": 1.0705363728467305
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474761210137609,
      "coreWealth": 1.0800073248065734
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674431208262647,
      "coreWealth": 1.0910074023608667
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996198136598727,
      "coreWealth": 1.0871751250629997
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028354708323573,
      "coreWealth": 1.09563953670143
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.128593865530262,
      "coreWealth": 1.1198780944747067
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262065963908716,
      "coreWealth": 1.1193565086046129
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.0992263981972892,
      "coreWealth": 1.0804814844320627
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943903342788581,
      "coreWealth": 1.0858316060279474
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0694853062726744,
      "coreWealth": 1.0617294938683197
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907350938115032,
      "coreWealth": 1.086651193727395
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973449895187724,
      "coreWealth": 1.0905152812876238
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1234233602882215,
      "coreWealth": 1.1071818624688636
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.15397457634323,
      "coreWealth": 1.1232397737777242
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.134161224228607,
      "coreWealth": 1.0924327547727966
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586699137659313,
      "coreWealth": 1.1320689934524655
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808531292487274,
      "coreWealth": 1.1388974199788078
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331168924555158,
      "coreWealth": 1.1792130807386136
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2187994029573377,
      "coreWealth": 1.1702362714638037
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2191189536314455,
      "coreWealth": 1.1878205115712637
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341892585535885,
      "coreWealth": 1.1960139858436407
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508560650598013,
      "coreWealth": 1.2231706201408772
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736877616706674,
      "coreWealth": 1.2294192852680719
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764695796239562,
      "coreWealth": 1.2199535819711804
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555865044093133,
      "coreWealth": 1.1976502513199476
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346760580137187,
      "coreWealth": 1.2751999989189322
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.371220129383615,
      "coreWealth": 1.2970657529712626
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903456395253215,
      "coreWealth": 1.3265139543851623
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.46435318850373,
      "coreWealth": 1.4037204462887998
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.512354835827117,
      "coreWealth": 1.4516382649050783
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4495527302690427,
      "coreWealth": 1.4054843413032614
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017308458314766,
      "coreWealth": 1.3797708399928097
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.472134083690609,
      "coreWealth": 1.4657788371978817
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.521286593688774,
      "coreWealth": 1.5395855801903815
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.551264475212468,
      "coreWealth": 1.5370521580096077
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825101135388342,
      "coreWealth": 1.5594440471252822
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118008809783064,
      "coreWealth": 1.5781464320275798
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.666385609256042,
      "coreWealth": 1.6465187287370455
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7024720253524424,
      "coreWealth": 1.676130376412466
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333621442467972,
      "coreWealth": 1.6898535699038095
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667178622568742,
      "coreWealth": 1.7116083806002655
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.797501399710248,
      "coreWealth": 1.7295305594299957
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583163450260701,
      "coreWealth": 1.673944369673799
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8213985203107426,
      "coreWealth": 1.7464947992594249
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.810210596816396,
      "coreWealth": 1.719065821775651
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572845489750007,
      "coreWealth": 1.7648636952751875
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189121833591193,
      "coreWealth": 1.7159754424955438
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182456178093567,
      "coreWealth": 1.7230156356791573
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.871224179007247,
      "coreWealth": 1.7612500237109086
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766044446735621,
      "coreWealth": 1.7256984732669731
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659727994739377,
      "coreWealth": 1.723930879752455
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8382116066252343,
      "coreWealth": 1.6707020979026135
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768163228463437,
      "coreWealth": 1.705571421779692
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8478917526763439,
      "coreWealth": 1.673981900445673
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.79057748754152,
      "coreWealth": 1.6122715369472411
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234454575118824,
      "coreWealth": 1.6435640886681075
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.849169503587164,
      "coreWealth": 1.6788509582710007
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019166592301694,
      "coreWealth": 1.644486615030789
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.855773028174617,
      "coreWealth": 1.718877119689896
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8625330821887642,
      "coreWealth": 1.6668172206165286
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8969985751003484,
      "coreWealth": 1.7121835270272794
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.943013799459499,
      "coreWealth": 1.7257754077399157
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372892585708101,
      "coreWealth": 1.7324932181259467
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779955096689612,
      "coreWealth": 1.7683786386638456
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865906556680395,
      "coreWealth": 1.8075104150850485
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9922080737689523,
      "coreWealth": 1.780723453282649
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577667558879985,
      "coreWealth": 1.7351742661679783
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438253721118004,
      "coreWealth": 1.7230639149838085
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746253473247053,
      "coreWealth": 1.7904265391349052
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0471761649491396,
      "coreWealth": 1.8643815751433328
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.067178402161823,
      "coreWealth": 1.8480246954035657
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1269433662240522,
      "coreWealth": 1.8970289679431571
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.2039341962182677,
      "coreWealth": 1.9541641139061534
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.172838609852109,
      "coreWealth": 1.901972917427803
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.2086172447296657,
      "coreWealth": 1.9407450870449572
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.265105302664632,
      "coreWealth": 1.9826949927991622
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2742169271592134,
      "coreWealth": 2.004952205787576
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.279638460650615,
      "coreWealth": 2.0363090369835404
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.326152273194402,
      "coreWealth": 2.092174299708978
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.363006952101749,
      "coreWealth": 2.0761676726123066
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.4269785046379653,
      "coreWealth": 2.121626955424543
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.439931016300124,
      "coreWealth": 2.0783064298678133
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4922099853709043,
      "coreWealth": 2.1238540661330054
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.485544426829217,
      "coreWealth": 2.1215658342259633
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4856790699692626,
      "coreWealth": 2.1062063670807065
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4786481648513905,
      "coreWealth": 2.109253642635897
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.4681300857742534,
      "coreWealth": 2.147606107126549
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.535440244512485,
      "coreWealth": 2.224568687418861
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867972207955754,
      "coreWealth": 2.2346968757392593
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.63945981622038,
      "coreWealth": 2.286595031867779
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.83064969098209,
      "coreWealth": 2.436398625510118
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.959610540237688,
      "coreWealth": 2.52921971889357
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.014180708362881,
      "coreWealth": 2.543131571420666
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.0338838636125494,
      "coreWealth": 2.581060182812961
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.2377378062778224,
      "coreWealth": 2.763994742835988
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970144453792805,
      "coreWealth": 2.8970712185813405
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.283361382874324,
      "coreWealth": 2.733258927263856
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.479464821619496,
      "coreWealth": 2.9254664003086237
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.665592474160744,
      "coreWealth": 3.060636652872008
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612682640857123,
      "coreWealth": 2.9644400419051258
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.482870837737786,
      "coreWealth": 2.8805767317095405
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.566317624161508,
      "coreWealth": 3.0140992507487887
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.5396119242393724,
      "coreWealth": 3.0031334582866633
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.453702082936076,
      "coreWealth": 2.9514797531293993
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.304942743171358,
      "coreWealth": 2.8318074482465523
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464407082978056,
      "cagr": 0.13434195980701324,
      "annVol": 0.1053701368638129,
      "sharpe": 1.251722180306386,
      "mdd": -0.14543360997907684,
      "calmar": 0.9237339279850144
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900060054074266,
      "cagr": 0.11711549613781358,
      "annVol": 0.10244965440111693,
      "sharpe": 1.1347138611485765,
      "mdd": -0.12440428529205438,
      "calmar": 0.9414104655870216
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.0704114811301015,
      "cagr": 0.13938743932427422,
      "annVol": 0.1027777394429092,
      "sharpe": 1.324443679669048,
      "mdd": -0.1273044552057344,
      "calmar": 1.0949140711455283
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954167745387974,
      "cagr": 0.11064129833783665,
      "annVol": 0.1010765458017144,
      "sharpe": 1.0914836327872075,
      "mdd": -0.10510086298830679,
      "calmar": 1.0527154125284992
    }
  ]
} as PdsCanonicalSummary;
